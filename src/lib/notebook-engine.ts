import defaultDbData from '../../data/textbook_db.json';

export interface SourceChunk {
  chunk_id: string;
  source_id: string;
  filename: string;
  unit?: number;
  unit_title?: string;
  section?: string;
  page_number: number;
  text: string;
  score?: number;
}

export interface SourceDocument {
  id: string;
  notebookId: string;
  filename: string;
  fileType: 'pdf' | 'docx' | 'txt' | 'md' | 'image';
  pageCount: number;
  status: 'Indexed ✓' | 'Uploading...' | 'Processing...' | 'Error';
  uploadedAt: string;
  size?: number;
  chunksCount: number;
  dataUrl?: string;
  rawText?: string;
}

export interface Notebook {
  id: string;
  title: string;
  description: string;
  createdAt: string;
  sources: SourceDocument[];
  activeSourceIds: string[];
}

export interface ChatCitation {
  sourceId: string;
  filename: string;
  pageNumber: number;
  section?: string;
  excerpt: string;
}

export interface ChatAttachment {
  name: string;
  type: 'image' | 'file';
  dataUrl?: string;
  text?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  attachments?: ChatAttachment[];
  citations?: ChatCitation[];
  timestamp: string;
  transformationFmt?: string;
}

export interface NotebookConversation {
  id: string;
  notebookId: string;
  title: string;
  updatedAt: string;
  messages: ChatMessage[];
}

// In-Memory & LocalStorage Registry
const CUSTOM_NOTEBOOKS: Record<string, Notebook> = {};
const CUSTOM_CHUNKS: Record<string, SourceChunk[]> = {};
const CONVERSATIONS: Record<string, NotebookConversation> = {};

const DEFAULT_NOTEBOOK_ID = 'notebook-pol-soc';
const DEFAULT_SOURCE_ID = 'src-textbook-pdf';

function initDefaultNotebook(): Notebook {
  const db = defaultDbData as any;
  const chunksCount = db.chunks ? db.chunks.length : 617;

  return {
    id: DEFAULT_NOTEBOOK_ID,
    title: 'Political Sociology of India',
    description: '451-page core textbook on Indian political sociology, state formation, power, & civil society.',
    createdAt: new Date().toISOString(),
    sources: [
      {
        id: DEFAULT_SOURCE_ID,
        notebookId: DEFAULT_NOTEBOOK_ID,
        filename: 'Political Sociology of India.pdf',
        fileType: 'pdf',
        pageCount: 451,
        status: 'Indexed ✓',
        uploadedAt: '2026-08-25',
        chunksCount
      }
    ],
    activeSourceIds: [DEFAULT_SOURCE_ID]
  };
}

// Initialize Default State
if (!CUSTOM_NOTEBOOKS[DEFAULT_NOTEBOOK_ID]) {
  CUSTOM_NOTEBOOKS[DEFAULT_NOTEBOOK_ID] = initDefaultNotebook();
  const db = defaultDbData as any;
  const defaultChunks: SourceChunk[] = (db.chunks || []).map((c: any) => ({
    chunk_id: c.chunk_id || `chk-${Math.random()}`,
    source_id: DEFAULT_SOURCE_ID,
    filename: 'Political Sociology of India.pdf',
    unit: c.unit,
    unit_title: c.unit_title,
    section: c.section,
    page_number: c.page_number,
    text: c.text
  }));
  CUSTOM_CHUNKS[DEFAULT_SOURCE_ID] = defaultChunks;
}

export function getNotebooks(): Notebook[] {
  return Object.values(CUSTOM_NOTEBOOKS);
}

export function getNotebook(id: string): Notebook | null {
  return CUSTOM_NOTEBOOKS[id] || null;
}

export function createNotebook(title: string, description: string = ''): Notebook {
  const id = `notebook-${Date.now()}`;
  const newNb: Notebook = {
    id,
    title,
    description,
    createdAt: new Date().toISOString(),
    sources: [],
    activeSourceIds: []
  };
  CUSTOM_NOTEBOOKS[id] = newNb;
  saveToLocalStorage();
  return newNb;
}

export function deleteNotebook(id: string) {
  if (id === DEFAULT_NOTEBOOK_ID) return;
  delete CUSTOM_NOTEBOOKS[id];
  saveToLocalStorage();
}

export function addCustomSource(
  notebookId: string,
  filename: string,
  content: string,
  fileType: 'pdf' | 'docx' | 'txt' | 'md' | 'image' = 'txt',
  dataUrl?: string,
  size?: number
): SourceDocument {
  const nb = CUSTOM_NOTEBOOKS[notebookId];
  const sourceId = `src-${Date.now()}`;

  const paragraphs = content.split('\n\n').filter(p => p.trim().length > 0);
  const chunks: SourceChunk[] = [];
  
  let pageNum = 1;
  let currentChunkText = "";

  paragraphs.forEach((p, idx) => {
    currentChunkText += p + "\n\n";
    if (currentChunkText.length >= 1500 || idx === paragraphs.length - 1) {
      chunks.push({
        chunk_id: `chk-${sourceId}-${idx}`,
        source_id: sourceId,
        filename,
        page_number: pageNum,
        section: `Page ${pageNum}`,
        text: currentChunkText.trim()
      });
      pageNum++;
      currentChunkText = "";
    }
  });

  const sourceDoc: SourceDocument = {
    id: sourceId,
    notebookId,
    filename,
    fileType,
    pageCount: Math.max(1, pageNum - 1),
    status: 'Indexed ✓',
    uploadedAt: new Date().toISOString().split('T')[0],
    size,
    chunksCount: chunks.length,
    dataUrl,
    rawText: content
  };

  CUSTOM_CHUNKS[sourceId] = chunks;

  if (nb) {
    nb.sources.push(sourceDoc);
    nb.activeSourceIds.push(sourceId);
  }

  saveToLocalStorage();
  return sourceDoc;
}

export function searchNotebookSources(
  notebookId: string,
  query: string,
  activeSourceIds?: string[],
  topK: number = 5
): SourceChunk[] {
  const nb = CUSTOM_NOTEBOOKS[notebookId] || CUSTOM_NOTEBOOKS[DEFAULT_NOTEBOOK_ID];
  const targetSourceIds = activeSourceIds && activeSourceIds.length > 0
    ? activeSourceIds
    : (nb ? nb.activeSourceIds : [DEFAULT_SOURCE_ID]);

  let allChunks: SourceChunk[] = [];
  targetSourceIds.forEach(sId => {
    if (CUSTOM_CHUNKS[sId]) {
      allChunks = allChunks.concat(CUSTOM_CHUNKS[sId]);
    }
  });

  if (allChunks.length === 0) {
    allChunks = CUSTOM_CHUNKS[DEFAULT_SOURCE_ID] || [];
  }

  const terms = query.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(t => t.length > 2);

  const scored = allChunks.map(c => {
    let score = 0;
    const textLower = c.text.toLowerCase();
    const secLower = (c.section || '').toLowerCase();

    terms.forEach(t => {
      if (textLower.includes(t)) score += 3;
      if (secLower.includes(t)) score += 6;
      if (textLower.includes(query.toLowerCase())) score += 10;
    });

    return { ...c, score };
  });

  scored.sort((a, b) => (b.score || 0) - (a.score || 0));

  const filtered = scored.filter(c => (c.score || 0) > 0);
  return filtered.length > 0 ? filtered.slice(0, topK) : allChunks.slice(0, topK);
}

// Conversation Management Functions
export function getNotebookConversations(notebookId: string): NotebookConversation[] {
  return Object.values(CONVERSATIONS).filter(c => c.notebookId === notebookId);
}

export function saveConversation(conv: NotebookConversation) {
  CONVERSATIONS[conv.id] = conv;
  saveToLocalStorage();
}

export function deleteConversation(id: string) {
  delete CONVERSATIONS[id];
  saveToLocalStorage();
}

function saveToLocalStorage() {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem('jiji_notebooks', JSON.stringify(CUSTOM_NOTEBOOKS));
    localStorage.setItem('jiji_conversations', JSON.stringify(CONVERSATIONS));
  } catch (e) {
    console.warn("LocalStorage save error", e);
  }
}
