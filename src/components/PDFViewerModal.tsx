"use client";

import React, { useState } from 'react';
import { X, ExternalLink, BookOpen, ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';

interface PDFViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialPage?: number;
  unitTitle?: string;
  contextText?: string;
}

export function PDFViewerModal({
  isOpen,
  onClose,
  initialPage = 17,
  unitTitle = "Introduction to Political Sociology",
  contextText,
}: PDFViewerModalProps) {
  const [currentPage, setCurrentPage] = useState<number>(initialPage);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in font-sans">
      <div className="relative w-full max-w-6xl h-[92vh] bg-stone-900 border border-stone-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col">
        {/* Header Bar */}
        <div className="px-5 py-3.5 bg-stone-950 border-b border-stone-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-teal-500/20 border border-teal-500/30 flex items-center justify-center text-teal-400">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-stone-100 font-serif">
                Political Sociology of India (Textbook)
              </h3>
              <p className="text-[11px] font-mono text-teal-400">
                {unitTitle} · Page {currentPage} of 451
              </p>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 bg-stone-900 border border-stone-800 rounded-xl px-2 py-1 font-mono text-xs text-stone-300">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                className="p-1 hover:text-white"
                title="Previous Page"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-2">Page {currentPage}</span>
              <button
                onClick={() => setCurrentPage(prev => Math.min(451, prev + 1))}
                className="p-1 hover:text-white"
                title="Next Page"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <a
              href={`/pdf/Political_Sociology_of_India.pdf#page=${currentPage}`}
              target="_blank"
              rel="noreferrer"
              className="p-2 text-stone-400 hover:text-stone-100 hover:bg-stone-800 rounded-xl transition-colors"
              title="Open PDF in new window"
            >
              <ExternalLink className="w-4 h-4" />
            </a>

            <button
              onClick={onClose}
              className="p-2 text-stone-400 hover:text-stone-100 hover:bg-stone-800 rounded-xl transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 bg-stone-950 overflow-hidden">
          {/* Side Context Chunk Summary */}
          {contextText && (
            <div className="hidden lg:block p-5 bg-stone-900/60 border-r border-stone-800 overflow-y-auto space-y-4 text-stone-300 text-xs leading-relaxed">
              <div className="font-mono text-[11px] uppercase tracking-wider text-amber-400 font-bold flex items-center gap-2">
                <span>Textbook Excerpt</span>
                <span className="text-stone-500">• Page {currentPage}</span>
              </div>
              <div className="p-4 bg-stone-950/80 border border-stone-800 rounded-2xl text-stone-300 italic whitespace-pre-wrap font-serif">
                "{contextText}"
              </div>
            </div>
          )}

          {/* Embedded PDF Viewer */}
          <div className={`${contextText ? 'lg:col-span-2' : 'lg:col-span-3'} h-full bg-stone-950`}>
            <iframe
              src={`/pdf/Political_Sociology_of_India.pdf#page=${currentPage}`}
              className="w-full h-full border-0"
              title={`Textbook Page ${currentPage}`}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
