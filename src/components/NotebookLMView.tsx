"use client";

import React, { useState, useRef, useEffect } from 'react';
import { 
  Sparkles, 
  Mic, 
  Send, 
  FileText, 
  Plus, 
  Check, 
  Copy, 
  ExternalLink, 
  FolderPlus, 
  BookOpen, 
  CheckSquare, 
  Square,
  Zap,
  HelpCircle,
  Flame,
  FileCheck,
  RotateCcw,
  MessageSquare
} from 'lucide-react';
import { RimmuCharacter, RimmuState } from '@/components/RimmuCharacter';
import { SourceViewerModal } from '@/components/SourceViewerModal';
import { 
  Notebook, 
  SourceDocument, 
  ChatMessage, 
  ChatCitation,
  getNotebooks, 
  getNotebook, 
  createNotebook, 
  addCustomSource 
} from '@/lib/notebook-engine';
import { chatWithNotebook } from '@/lib/openai/notebook-ai';
import { JIJI_PERSONALITY } from '@/lib/jiji-personality';

export function NotebookLMView() {
  const [notebooks, setNotebooks] = useState<Notebook[]>([]);
  const [activeNotebook, setActiveNotebook] = useState<Notebook | null>(null);
  const [activeSourceIds, setActiveSourceIds] = useState<string[]>([]);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputQuery, setInputQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);

  // File Upload Modal & State
  const [uploading, setUploading] = useState(false);
  const [showNewNotebookModal, setShowNewNotebookModal] = useState(false);
  const [newNbTitle, setNewNbTitle] = useState('');

  // Source Viewer Modal State
  const [viewerOpen, setViewerOpen] = useState(false);
  const [activeCitation, setActiveCitation] = useState<ChatCitation | null>(null);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);

  const [rimmuState, setRimmuState] = useState<RimmuState>('idle');
  const [rimmuMsg, setRimmuMsg] = useState('');

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const nbs = getNotebooks();
    setNotebooks(nbs);
    if (nbs.length > 0) {
      setActiveNotebook(nbs[0]);
      setActiveSourceIds(nbs[0].activeSourceIds);
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSourceToggle = (sourceId: string) => {
    setActiveSourceIds(prev => {
      if (prev.includes(sourceId)) {
        return prev.filter(id => id !== sourceId);
      } else {
        return [...prev, sourceId];
      }
    });
  };

  const handleSelectAllSources = () => {
    if (!activeNotebook) return;
    const allIds = activeNotebook.sources.map(s => s.id);
    if (activeSourceIds.length === allIds.length) {
      setActiveSourceIds([]);
    } else {
      setActiveSourceIds(allIds);
    }
  };

  const handleCreateNotebook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNbTitle.trim()) return;
    const nb = createNotebook(newNbTitle);
    setNotebooks(getNotebooks());
    setActiveNotebook(nb);
    setActiveSourceIds([]);
    setNewNbTitle('');
    setShowNewNotebookModal(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeNotebook) return;

    setUploading(true);
    setRimmuState('thinking');
    setRimmuMsg(`Indexing ${file.name}...`);

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = (event.target?.result as string) || "Sample source document content.";
      const doc = addCustomSource(activeNotebook.id, file.name, text, 'txt');
      
      const updatedNb = getNotebook(activeNotebook.id);
      if (updatedNb) {
        setActiveNotebook(updatedNb);
        setActiveSourceIds(updatedNb.activeSourceIds);
      }

      setUploading(false);
      setRimmuState('celebrating');
      setRimmuMsg(`Indexed ${file.name}!`);
    };
    reader.readAsText(file);
  };

  const handleSendMessage = async (queryText: string, fmt?: string) => {
    if (!queryText.trim() || !activeNotebook) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: queryText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    if (!fmt) setInputQuery('');
    setLoading(true);

    setRimmuState('thinking');
    setRimmuMsg(JIJI_PERSONALITY.thinking.reassurance);

    try {
      const response = await chatWithNotebook(
        activeNotebook.id,
        queryText,
        messages,
        activeSourceIds,
        fmt
      );

      const aiMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        role: 'assistant',
        content: response.answer,
        citations: response.citations,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        transformationFmt: fmt
      };

      setMessages(prev => [...prev, aiMsg]);
      setRimmuState('pointing');
      setRimmuMsg(fmt ? `Transformed into ${fmt.toUpperCase()}!` : "Here is what your sources say, Jiji.");
    } catch (err) {
      console.error(err);
      setRimmuState('facepalm');
      setRimmuMsg("Oops. Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const handleVoiceInput = () => {
    if (isListening) {
      setIsListening(false);
      setRimmuState('idle');
    } else {
      setIsListening(true);
      setRimmuState('listening');
      setRimmuMsg(JIJI_PERSONALITY.mic.startGreeting);

      setTimeout(() => {
        const query = "Explain David Easton's systems approach naturally based on my sources.";
        setInputQuery(query);
        setIsListening(false);
        setRimmuState('pointing');
        setRimmuMsg("Voice captured! Click ASK to send.");
      }, 2500);
    }
  };

  const handleCopyMessage = (msgId: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedMsgId(msgId);
    setTimeout(() => setCopiedMsgId(null), 2000);
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Notebook Top Bar & Source Panel Toggle */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-stone-900 border border-stone-800 rounded-3xl p-6 shadow-xl">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-amber-500/10 border border-amber-500/30 text-amber-400 rounded-2xl">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <select
                value={activeNotebook?.id || ''}
                onChange={e => {
                  const nb = getNotebook(e.target.value);
                  if (nb) {
                    setActiveNotebook(nb);
                    setActiveSourceIds(nb.activeSourceIds);
                    setMessages([]);
                  }
                }}
                className="bg-stone-950 border border-stone-800 text-white font-serif font-bold text-lg rounded-xl px-3 py-1 focus:outline-none"
              >
                {notebooks.map(nb => (
                  <option key={nb.id} value={nb.id}>
                    {nb.title}
                  </option>
                ))}
              </select>

              <button
                onClick={() => setShowNewNotebookModal(true)}
                className="p-2 bg-stone-950 hover:bg-stone-800 border border-stone-800 rounded-xl text-stone-300 hover:text-amber-400 transition-colors"
                title="Create New Notebook"
              >
                <FolderPlus className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs font-mono text-stone-400 mt-1">
              {activeNotebook?.sources.length || 0} Sources · {activeSourceIds.length} Active in Search
            </p>
          </div>
        </div>

        <RimmuCharacter size="md" state={rimmuState} customMessage={rimmuMsg} />
      </div>

      {/* Main Grid: Left Source Library + Right Conversational Notebook */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Source Library Panel */}
        <div className="lg:col-span-4 bg-stone-900 border border-stone-800 rounded-3xl p-6 space-y-5 shadow-xl">
          <div className="flex items-center justify-between border-b border-stone-800 pb-3 font-mono text-xs">
            <span className="font-bold text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
              <FileText className="w-4 h-4" />
              NOTEBOOK SOURCES
            </span>
            <button
              onClick={handleSelectAllSources}
              className="text-[11px] text-teal-400 hover:underline flex items-center gap-1"
            >
              {activeSourceIds.length === (activeNotebook?.sources.length || 0) ? (
                <>
                  <CheckSquare className="w-3.5 h-3.5" /> Deselect All
                </>
              ) : (
                <>
                  <Square className="w-3.5 h-3.5" /> Select All
                </>
              )}
            </button>
          </div>

          {/* Sources List */}
          <div className="space-y-2.5 font-mono text-xs">
            {activeNotebook?.sources.map(src => {
              const isChecked = activeSourceIds.includes(src.id);
              return (
                <div
                  key={src.id}
                  onClick={() => handleSourceToggle(src.id)}
                  className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-center justify-between ${
                    isChecked
                      ? 'bg-stone-950 border-amber-500/60 text-stone-100 shadow-md'
                      : 'bg-stone-950/40 border-stone-800 text-stone-500 hover:text-stone-300'
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => {}}
                      className="accent-amber-500"
                    />
                    <div className="truncate">
                      <span className="font-bold block truncate text-stone-200">{src.filename}</span>
                      <span className="text-[10px] text-stone-400">{src.pageCount} pages · Indexed</span>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 text-[10px] rounded-full border border-emerald-500/30">
                    ✓
                  </span>
                </div>
              );
            })}
          </div>

          {/* Upload New Source Button */}
          <label className="w-full py-3 bg-stone-950 hover:bg-stone-800 border border-dashed border-stone-700 hover:border-amber-400 rounded-2xl text-stone-300 font-mono text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-all">
            <Plus className="w-4 h-4 text-amber-400" />
            <span>{uploading ? 'Processing & Indexing...' : '+ Upload Source (PDF / TXT / MD)'}</span>
            <input
              type="file"
              accept=".pdf,.txt,.md,.docx"
              onChange={handleFileUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>
        </div>

        {/* Right Column: Main Notebook Conversation Stream */}
        <div className="lg:col-span-8 bg-stone-900 border border-stone-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl min-h-[600px] flex flex-col justify-between">
          {/* Chat Stream Messages */}
          <div className="space-y-6 flex-1 overflow-y-auto max-h-[550px] pr-2 no-scrollbar">
            {messages.length === 0 ? (
              <div className="text-center py-16 space-y-4">
                <div className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto">
                  <Sparkles className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-serif font-bold text-white">
                  Ask your notebook anything.
                </h3>
                <p className="text-stone-400 text-xs font-mono max-w-md mx-auto">
                  Natural human conversation grounded in your {activeNotebook?.sources.length || 1} active source documents.
                </p>

                {/* Quick Prompts */}
                <div className="flex flex-wrap justify-center gap-2 pt-4 font-mono text-xs">
                  {[
                    "Explain David Easton's systems approach naturally.",
                    "What is political socialization?",
                    "Compare structural functionalism and behaviouralism.",
                    "Summarize key definitions in Unit 1."
                  ].map((qp, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSendMessage(qp)}
                      className="px-3.5 py-2 bg-stone-950 hover:bg-stone-800 border border-stone-800 rounded-xl text-stone-300 text-[11px] transition-all hover:scale-102"
                    >
                      "{qp}"
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map(msg => (
                <div
                  key={msg.id}
                  className={`space-y-3 ${msg.role === 'user' ? 'text-right' : 'text-left'}`}
                >
                  <div className="flex items-center gap-2 font-mono text-[10px] text-stone-400 justify-start">
                    <span className="font-bold text-amber-400 uppercase">
                      {msg.role === 'user' ? 'JIJI' : 'NOTEBOOK TUTOR'}
                    </span>
                    <span>· {msg.timestamp}</span>
                    {msg.transformationFmt && (
                      <span className="px-2 py-0.5 bg-teal-500/10 text-teal-300 border border-teal-500/30 rounded-full font-bold uppercase">
                        {msg.transformationFmt}
                      </span>
                    )}
                  </div>

                  {/* Message Bubble */}
                  <div
                    className={`inline-block p-5 rounded-3xl text-sm leading-relaxed text-stone-100 font-sans whitespace-pre-wrap max-w-full text-left shadow-lg ${
                      msg.role === 'user'
                        ? 'bg-amber-500/15 border border-amber-500/30 text-amber-100'
                        : 'bg-stone-950 border border-stone-800 text-stone-200'
                    }`}
                  >
                    {msg.content}
                  </div>

                  {/* Citations list for assistant messages */}
                  {msg.role === 'assistant' && msg.citations && msg.citations.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 pt-1 font-mono text-xs">
                      <span className="text-stone-500 text-[10px] font-bold uppercase">Sources:</span>
                      {msg.citations.map((cit, cIdx) => (
                        <button
                          key={cIdx}
                          onClick={() => {
                            setActiveCitation(cit);
                            setViewerOpen(true);
                          }}
                          className="px-3 py-1 bg-stone-950 hover:bg-stone-800 border border-stone-800 rounded-xl text-teal-400 hover:text-teal-300 font-bold text-[11px] flex items-center gap-1.5 transition-colors"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>{cit.filename} · p.{cit.pageNumber}</span>
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Post-Answer Transformations Pills */}
                  {msg.role === 'assistant' && (
                    <div className="p-3 bg-stone-950/60 border border-stone-800/80 rounded-2xl space-y-2 pt-2">
                      <span className="font-mono text-[10px] text-amber-400 font-bold uppercase tracking-wider block">
                        Transform Answer:
                      </span>
                      <div className="flex flex-wrap gap-1.5 font-mono text-xs">
                        {[
                          { fmt: '2marks', label: '2 MARKS' },
                          { fmt: '4marks', label: '4 MARKS' },
                          { fmt: '200-250w', label: '200–250 WORDS' },
                          { fmt: '400-450w', label: '400–450 WORDS' },
                          { fmt: 'simplify', label: 'SIMPLIFY' },
                          { fmt: 'mcqs', label: 'MCQs' },
                          { fmt: 'summary', label: 'SUMMARIZE' }
                        ].map(tf => (
                          <button
                            key={tf.fmt}
                            onClick={() => {
                              const lastUserMsg = [...messages].reverse().find(m => m.role === 'user')?.content || "Explain this topic";
                              handleSendMessage(lastUserMsg, tf.fmt);
                            }}
                            className="px-2.5 py-1 bg-stone-900 hover:bg-stone-800 border border-stone-800 rounded-xl text-stone-300 hover:text-white text-[11px] transition-all"
                          >
                            [ {tf.label} ]
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Bottom Chat Input Form */}
          <form onSubmit={e => { e.preventDefault(); handleSendMessage(inputQuery); }} className="space-y-3 pt-4 border-t border-stone-800">
            <div className="relative flex items-center bg-stone-950 border-2 border-stone-800 focus-within:border-teal-500 rounded-2xl p-2 shadow-inner transition-colors">
              <input
                type="text"
                value={inputQuery}
                onChange={e => setInputQuery(e.target.value)}
                placeholder="Ask anything from your uploaded notebook sources..."
                className="flex-1 bg-transparent px-4 py-3 text-sm text-stone-100 placeholder-stone-500 focus:outline-none font-sans"
              />

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleVoiceInput}
                  className={`p-3 rounded-xl border text-xs font-mono font-bold flex items-center gap-1.5 transition-all ${
                    isListening
                      ? 'bg-rose-500 text-white border-rose-400 animate-pulse'
                      : 'bg-stone-900 text-teal-400 border-stone-800 hover:border-teal-500/50'
                  }`}
                >
                  <Mic className="w-4 h-4" />
                  <span className="hidden sm:inline">{isListening ? 'LISTENING...' : 'Speak'}</span>
                </button>

                <button
                  type="submit"
                  disabled={!inputQuery.trim() || loading}
                  className="px-6 py-3 bg-gradient-to-r from-teal-500 to-amber-500 disabled:opacity-50 text-slate-950 font-extrabold rounded-xl font-mono text-xs uppercase tracking-wider flex items-center gap-1 hover:scale-105 transition-transform"
                >
                  <span>ASK →</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* Source Viewer Modal */}
      <SourceViewerModal
        isOpen={viewerOpen}
        onClose={() => setViewerOpen(false)}
        citation={activeCitation}
        onAskAboutText={(text, pageNum) => {
          handleSendMessage(`Explain this passage from page ${pageNum}: "${text}"`);
        }}
      />
    </div>
  );
}
