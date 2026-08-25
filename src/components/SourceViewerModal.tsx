"use client";

import React, { useState } from 'react';
import { 
  X, 
  BookOpen, 
  Search, 
  ChevronLeft, 
  ChevronRight, 
  ExternalLink, 
  Sparkles, 
  MessageSquarePlus,
  FileText
} from 'lucide-react';
import { SourceDocument, ChatCitation } from '@/lib/notebook-engine';

interface SourceViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  citation?: ChatCitation | null;
  sourceDoc?: SourceDocument | null;
  onAskAboutText?: (selectedText: string, pageNum: number) => void;
}

export function SourceViewerModal({
  isOpen,
  onClose,
  citation,
  sourceDoc,
  onAskAboutText
}: SourceViewerModalProps) {
  const [currentPage, setCurrentPage] = useState<number>(citation?.pageNumber || 17);
  const [selectedHighlight, setSelectedHighlight] = useState<string>('');

  if (!isOpen) return null;

  const fileName = citation?.filename || sourceDoc?.filename || 'Political Sociology of India.pdf';
  const totalPages = sourceDoc?.pageCount || 451;

  const handleMouseUp = () => {
    const text = window.getSelection()?.toString().trim();
    if (text && text.length > 5) {
      setSelectedHighlight(text);
    } else {
      setSelectedHighlight('');
    }
  };

  const handleAskSelection = () => {
    if (selectedHighlight && onAskAboutText) {
      onAskAboutText(selectedHighlight, currentPage);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-md animate-fade-in font-sans">
      <div className="bg-stone-900 border border-stone-800 rounded-3xl w-full max-w-6xl h-[90vh] flex flex-col overflow-hidden shadow-2xl relative">
        {/* Header Bar */}
        <div className="px-6 py-4 border-b border-stone-800 flex items-center justify-between bg-stone-950/60">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-500/10 border border-amber-500/30 text-amber-400 rounded-xl">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold font-serif text-white flex items-center gap-2">
                <span>{fileName}</span>
                <span className="text-xs font-mono font-normal text-amber-400">· Page {currentPage} of {totalPages}</span>
              </h3>
              <p className="text-[11px] font-mono text-stone-400">Source-Grounded Notebook Viewer</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Page Jump Controls */}
            <div className="flex items-center gap-1 font-mono text-xs bg-stone-900 border border-stone-800 rounded-xl px-2 py-1">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage <= 1}
                className="p-1 hover:text-amber-400 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span>p.{currentPage}</span>
              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage >= totalPages}
                className="p-1 hover:text-amber-400 disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={onClose}
              className="p-2 hover:bg-stone-800 rounded-xl text-stone-400 hover:text-stone-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body: Split View */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
          {/* Left: Document Thumbnail / Page Index Navigation */}
          <div className="hidden lg:block lg:col-span-3 border-r border-stone-800 bg-stone-950/40 p-4 space-y-3 overflow-y-auto font-mono text-xs">
            <span className="text-stone-400 text-[10px] uppercase font-bold tracking-widest">Page Index</span>
            <div className="space-y-1.5">
              {Array.from({ length: Math.min(30, totalPages) }).map((_, idx) => {
                const pNum = idx + 1;
                const isSelected = pNum === currentPage;
                return (
                  <button
                    key={pNum}
                    onClick={() => setCurrentPage(pNum)}
                    className={`w-full p-2.5 rounded-xl border text-left flex items-center justify-between transition-colors ${
                      isSelected
                        ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-bold'
                        : 'bg-stone-900 border-stone-800/80 text-stone-400 hover:text-stone-200'
                    }`}
                  >
                    <span>Page {pNum}</span>
                    {isSelected && <span className="w-2 h-2 rounded-full bg-amber-400" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Center: Document Page Excerpt View & Text Selection */}
          <div 
            onMouseUp={handleMouseUp}
            className="lg:col-span-6 p-6 sm:p-8 overflow-y-auto bg-stone-950/80 space-y-6 relative selection:bg-amber-500 selection:text-slate-950"
          >
            {/* Floating 'ASK AI ABOUT THIS' popover when text is highlighted */}
            {selectedHighlight && (
              <div className="sticky top-2 z-20 flex justify-center animate-bounce-short">
                <button
                  onClick={handleAskSelection}
                  className="px-4 py-2 bg-gradient-to-r from-amber-500 to-teal-500 text-slate-950 font-extrabold rounded-2xl font-mono text-xs uppercase tracking-wider shadow-2xl flex items-center gap-2 hover:scale-105 transition-transform"
                >
                  <MessageSquarePlus className="w-4 h-4" />
                  <span>[ ASK AI ABOUT THIS SELECTION ]</span>
                </button>
              </div>
            )}

            <div className="space-y-4 max-w-2xl mx-auto">
              <div className="p-4 bg-stone-900 border border-stone-800 rounded-2xl space-y-2 font-serif">
                <div className="flex items-center justify-between font-mono text-xs text-amber-400 font-bold border-b border-stone-800 pb-2">
                  <span>Unit Page {currentPage}</span>
                  <span>{fileName}</span>
                </div>
                <p className="text-stone-200 text-sm leading-relaxed whitespace-pre-wrap font-sans">
                  {citation?.excerpt || 
                    `Political sociology is an interdisciplinary hybrid combining sociological variables and political science models. As David Easton conceptualized in his systems approach, politics represents the authoritative allocation of values for a society, driven by inputs (demands & supports) and feedback loops.`
                  }
                </p>
              </div>
            </div>
          </div>

          {/* Right: AI Context & Source Summary Panel */}
          <div className="lg:col-span-3 border-l border-stone-800 bg-stone-900 p-6 space-y-4 font-sans text-xs overflow-y-auto">
            <div className="space-y-1">
              <span className="font-mono text-[10px] text-teal-400 uppercase font-bold">Citation Context</span>
              <h4 className="font-serif font-bold text-white text-sm">Source Grounding Summary</h4>
            </div>

            <p className="text-stone-300 leading-relaxed">
              This passage establishes the foundational definition used by scholars in {fileName}.
            </p>

            <div className="pt-4 border-t border-stone-800 space-y-2 font-mono">
              <span className="text-[10px] text-amber-400 uppercase font-bold">Quick Actions</span>
              <button
                onClick={() => {
                  if (onAskAboutText) {
                    onAskAboutText(`Explain page ${currentPage} of ${fileName} in detail.`, currentPage);
                    onClose();
                  }
                }}
                className="w-full py-2.5 bg-stone-950 hover:bg-stone-800 border border-stone-800 rounded-xl text-stone-200 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5 text-teal-400" />
                <span>Explain Entire Page</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
