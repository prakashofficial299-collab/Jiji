"use client";

import React, { useState } from 'react';
import { Header } from '@/components/Header';
import { PDFViewerModal } from '@/components/PDFViewerModal';
import { Search as SearchIcon, BookOpen, ExternalLink, Sparkles } from 'lucide-react';
import { TextbookChunk } from '@/lib/rag';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<TextbookChunk[]>([]);
  const [searching, setSearching] = useState(false);

  const [pdfOpen, setPdfOpen] = useState(false);
  const [targetPage, setTargetPage] = useState(17);
  const [targetText, setTargetText] = useState('');

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!query.trim()) return;

    setSearching(true);
    try {
      const res = await fetch(`/api/rag/search?q=${encodeURIComponent(query)}&limit=10`);
      if (res.ok) {
        const data = await res.json();
        setResults(data.chunks || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSearching(false);
    }
  };

  const openPage = (pageNum: number, text: string) => {
    setTargetPage(pageNum);
    setTargetText(text);
    setPdfOpen(true);
  };

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 font-sans relative">
      <Header />
      <main className="max-w-5xl mx-auto px-4 py-12 space-y-8">
        <div className="space-y-2 text-center max-w-2xl mx-auto">
          <span className="font-mono text-xs text-amber-400 font-bold uppercase tracking-widest">
            451-PAGE TEXTBOOK SEARCH
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold font-serif text-white">
            Search Political Sociology of India
          </h1>
          <p className="text-xs text-stone-400 font-mono">
            Type any scholar name, concept, theory, or keyword (e.g. 'Easton', 'Lipset', 'Behaviouralism').
          </p>
        </div>

        <form onSubmit={handleSearch} className="max-w-2xl mx-auto flex items-center gap-2">
          <div className="relative flex-1">
            <SearchIcon className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-stone-500" />
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search 451 textbook pages..."
              className="w-full bg-stone-900 border border-stone-800 focus:border-teal-500 rounded-2xl pl-12 pr-4 py-3.5 text-sm text-stone-100 placeholder-stone-500 focus:outline-none transition-colors"
            />
          </div>
          <button
            type="submit"
            disabled={searching || !query.trim()}
            className="px-6 py-3.5 bg-teal-500 hover:bg-teal-600 disabled:opacity-50 text-slate-950 font-bold rounded-2xl font-mono text-xs uppercase tracking-wider shadow-lg"
          >
            {searching ? 'Searching...' : 'Search'}
          </button>
        </form>

        {/* Results List */}
        <div className="space-y-4 max-w-3xl mx-auto">
          {results.map((chunk, idx) => (
            <div
              key={chunk.chunk_id || idx}
              onClick={() => openPage(chunk.page_number, chunk.text)}
              className="p-5 bg-stone-900 border border-stone-800 hover:border-teal-500/40 rounded-2xl space-y-3 text-xs cursor-pointer transition-all hover:-translate-y-0.5 shadow-md"
            >
              <div className="flex items-center justify-between font-mono text-amber-400 font-bold">
                <span>Unit {chunk.unit}: {chunk.unit_title}</span>
                <span className="text-teal-400 flex items-center gap-1">
                  Page {chunk.page_number} <ExternalLink className="w-3.5 h-3.5" />
                </span>
              </div>

              {chunk.section && (
                <div className="font-semibold text-stone-200 text-sm font-serif">
                  {chunk.section}
                </div>
              )}

              <p className="text-stone-300 leading-relaxed italic line-clamp-3">
                "{chunk.text}"
              </p>
            </div>
          ))}
        </div>
      </main>

      <PDFViewerModal
        isOpen={pdfOpen}
        onClose={() => setPdfOpen(false)}
        initialPage={targetPage}
        contextText={targetText}
      />
    </div>
  );
}
