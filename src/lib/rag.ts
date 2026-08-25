import dbData from '../../data/textbook_db.json';

export interface TextbookChunk {
  chunk_id: string;
  unit: number;
  unit_title: string;
  section: string;
  page_number: number;
  text: string;
  score?: number;
}

export interface RetrievalResult {
  query: string;
  chunks: TextbookChunk[];
  topPages: number[];
  unitNumbers: number[];
  confidence: number;
}

export function searchTextbook(query: string, topK: number = 5): RetrievalResult {
  const db = dbData as { pages: any[]; chunks: TextbookChunk[]; total_pages: number; units: Record<string, string> };

  if (!db.chunks || db.chunks.length === 0) {
    return {
      query,
      chunks: [],
      topPages: [],
      unitNumbers: [],
      confidence: 0
    };
  }

  const queryTerms = query.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(t => t.length > 2);

  const scoredChunks = db.chunks.map(chunk => {
    let score = 0;
    const textLower = chunk.text.toLowerCase();
    const sectionLower = (chunk.section || '').toLowerCase();
    const unitTitleLower = (chunk.unit_title || '').toLowerCase();

    for (const term of queryTerms) {
      if (textLower.includes(term)) score += 3;
      if (sectionLower.includes(term)) score += 6;
      if (unitTitleLower.includes(term)) score += 4;

      if (textLower.includes(query.toLowerCase())) score += 12;
    }

    return { ...chunk, score };
  });

  scoredChunks.sort((a, b) => (b.score || 0) - (a.score || 0));

  const topChunks = scoredChunks.filter(c => (c.score || 0) > 0).slice(0, topK);
  const finalChunks = topChunks.length > 0 ? topChunks : db.chunks.slice(0, topK);

  const topPages = Array.from(new Set(finalChunks.map(c => c.page_number))).sort((a, b) => a - b);
  const unitNumbers = Array.from(new Set(finalChunks.map(c => c.unit))).sort((a, b) => a - b);

  const confidence = Math.min(0.98, Math.max(0.65, (finalChunks[0]?.score || 5) / 25 + 0.6));

  return {
    query,
    chunks: finalChunks,
    topPages,
    unitNumbers,
    confidence
  };
}

export function getPageContent(pageNumber: number) {
  const db = dbData as { pages: any[] };
  return db.pages.find(p => p.page_number === pageNumber) || null;
}
