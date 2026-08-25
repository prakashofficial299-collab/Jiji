"use client";

import React, { useState, useRef, useEffect } from 'react';
import { 
  Sparkles, 
  Mic, 
  Send, 
  BookOpen, 
  Copy, 
  Check, 
  ExternalLink, 
  ArrowRight, 
  RotateCcw,
  CheckCircle2,
  Clock,
  Zap,
  Volume2
} from 'lucide-react';
import { RimmuCharacter, RimmuState } from '@/components/RimmuCharacter';
import { PDFViewerModal } from '@/components/PDFViewerModal';
import { AnswerFormatMode, getFormatLabel, AIResponse } from '@/lib/ai-provider';
import { JIJI_PERSONALITY, getRandomItem } from '@/lib/jiji-personality';

interface RecentQuestion {
  id: string;
  prompt: string;
  format: AnswerFormatMode;
  timestamp: string;
  response: AIResponse;
}

export function AskQuestionEngine() {
  const [query, setQuery] = useState('');
  const [selectedFormat, setSelectedFormat] = useState<AnswerFormatMode | null>(null);
  const [detectedFormat, setDetectedFormat] = useState<AnswerFormatMode>('4marks');
  const [showFormatSelector, setShowFormatSelector] = useState(false);

  const [loading, setLoading] = useState(false);
  const [currentResponse, setCurrentResponse] = useState<AIResponse | null>(null);
  const [activeQuery, setActiveQuery] = useState('');

  const [recentQuestions, setRecentQuestions] = useState<RecentQuestion[]>([]);
  const [copied, setCopied] = useState(false);
  const [isListening, setIsListening] = useState(false);

  const [rimmuState, setRimmuState] = useState<RimmuState>('idle');
  const [rimmuMsg, setRimmuMsg] = useState('');

  const [pdfOpen, setPdfOpen] = useState(false);
  const [pdfPage, setPdfPage] = useState(17);

  const formatCards: { mode: AnswerFormatMode; label: string; sub: string }[] = [
    { mode: '2marks', label: '2 MARKS', sub: 'Very short (~50w)' },
    { mode: '4marks', label: '4 MARKS', sub: 'Short (~120w)' },
    { mode: 'short', label: '250 WORDS', sub: 'Short essay' },
    { mode: 'long', label: '450 WORDS', sub: 'Long essay' },
    { mode: 'mcq', label: 'QUICK / MCQ', sub: '1-2 marks' },
    { mode: 'explain', label: 'EXPLAIN', sub: 'Conceptual' },
    { mode: 'compare', label: 'COMPARE', sub: 'Table format' },
    { mode: 'auto', label: 'AUTO', sub: 'You decide' },
  ];

  const suggestionChips = [
    "Explain David Easton's systems approach.",
    "What is political socialization?",
    "Explain the meaning of hegemony.",
    "Who proposed the systems theory?",
    "Compare elite theory and pluralism."
  ];

  // Infer format when query changes
  const handleQueryChange = (val: string) => {
    setQuery(val);
    const qLower = val.toLowerCase();
    if (qLower.startsWith('who') || qLower.startsWith('define')) {
      setDetectedFormat('2marks');
    } else if (qLower.includes('compare') || qLower.includes('difference')) {
      setDetectedFormat('compare');
    } else if (qLower.includes('discuss') || qLower.includes('systems approach') || qLower.includes('critically')) {
      setDetectedFormat('long');
    } else {
      setDetectedFormat('4marks');
    }
  };

  const handleInitialSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!query.trim()) return;

    // Show format selection step
    setShowFormatSelector(true);
    setRimmuState('pointing');
    setRimmuMsg(`How should I answer this for you, Jiji? I recommend ${getFormatLabel(detectedFormat)}.`);
  };

  const executeGeneration = async (promptText: string, formatMode: AnswerFormatMode) => {
    setLoading(true);
    setShowFormatSelector(false);
    setActiveQuery(promptText);
    setSelectedFormat(formatMode);

    setRimmuState('thinking');
    setRimmuMsg(JIJI_PERSONALITY.thinking.reassurance);

    try {
      const res = await fetch('/api/ai/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: promptText, mode: formatMode })
      });

      if (res.ok) {
        const data: AIResponse = await res.json();
        setCurrentResponse(data);
        setRimmuState('celebrating');
        setRimmuMsg(formatMode === 'long' ? "450 words. Someone is feeling ambitious!" : "Found it! Textbook citation attached.");

        // Add to Recent Questions
        const newRecent: RecentQuestion = {
          id: `req-${Date.now()}`,
          prompt: promptText,
          format: formatMode,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          response: data
        };
        setRecentQuestions(prev => [newRecent, ...prev.slice(0, 4)]);
      }
    } catch (err) {
      console.error(err);
      setRimmuState('facepalm');
      setRimmuMsg("Oops. Something broke. Try again, Jiji.");
    } finally {
      setLoading(false);
    }
  };

  const handleVoiceToggle = () => {
    if (isListening) {
      setIsListening(false);
      setRimmuState('idle');
      setRimmuMsg(JIJI_PERSONALITY.mic.gotIt);
    } else {
      setIsListening(true);
      setRimmuState('listening');
      setRimmuMsg(JIJI_PERSONALITY.mic.startGreeting);

      setTimeout(() => {
        const sampleQuery = "Explain David Easton's systems approach in political sociology for 4 marks.";
        setQuery(sampleQuery);
        handleQueryChange(sampleQuery);
        setIsListening(false);
        setRimmuState('pointing');
        setRimmuMsg("Voice captured! Choose your format below.");
        setShowFormatSelector(true);
      }, 2600);
    }
  };

  const handleCopy = () => {
    if (!currentResponse) return;
    navigator.clipboard.writeText(currentResponse.answer);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="space-y-8 font-sans">
      {/* 1. PRIMARY HERO QUESTION ENGINE */}
      <div className="bg-stone-900 border-2 border-amber-500/40 rounded-3xl p-6 sm:p-10 shadow-2xl space-y-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-teal-500/10 border border-teal-500/30 rounded-full font-mono text-xs text-teal-300 font-bold">
              <Sparkles className="w-3.5 h-3.5 text-teal-400" />
              <span>THE EXAM ANSWER ENGINE · 451 PAGES INDEXED</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold font-serif text-white tracking-tight">
              Ask Jiji anything.
            </h1>
            <p className="text-stone-300 text-sm sm:text-base max-w-xl font-sans leading-relaxed">
              Your 451-page Political Sociology textbook, without the 451-page headache.
            </p>
          </div>

          <RimmuCharacter size="md" state={rimmuState} customMessage={rimmuMsg} />
        </div>

        {/* Search Input Box */}
        <form onSubmit={handleInitialSubmit} className="space-y-3 pt-2">
          <div className="relative flex items-center bg-stone-950 border-2 border-stone-800 focus-within:border-teal-500 rounded-2xl p-2 shadow-inner transition-colors">
            <input
              type="text"
              value={query}
              onChange={e => handleQueryChange(e.target.value)}
              placeholder="What's your question, Jiji? (e.g. 'Explain David Easton's systems approach')..."
              className="flex-1 bg-transparent px-4 py-3 text-sm sm:text-base text-stone-100 placeholder-stone-500 focus:outline-none font-sans"
            />

            <div className="flex items-center gap-2">
              {/* Voice Button */}
              <button
                type="button"
                onClick={handleVoiceToggle}
                className={`p-3 rounded-xl border text-xs font-mono font-bold flex items-center gap-1.5 transition-all ${
                  isListening
                    ? 'bg-rose-500 text-white border-rose-400 animate-pulse'
                    : 'bg-stone-900 text-teal-400 border-stone-800 hover:border-teal-500/50'
                }`}
              >
                <Mic className="w-4 h-4" />
                <span className="hidden sm:inline">{isListening ? 'LISTENING...' : 'Speak'}</span>
              </button>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={!query.trim() || loading}
                className="px-6 py-3 bg-gradient-to-r from-teal-500 to-amber-500 disabled:opacity-50 text-slate-950 font-extrabold rounded-xl font-mono text-xs uppercase tracking-wider flex items-center gap-1.5 hover:scale-105 active:scale-95 transition-all shadow-md"
              >
                <span>ASK →</span>
              </button>
            </div>
          </div>

          {/* Suggestion Chips */}
          <div className="flex flex-wrap items-center gap-2 pt-1 font-mono text-xs">
            <span className="text-stone-400 text-[11px] font-bold uppercase">Try asking:</span>
            {suggestionChips.map((chip, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  handleQueryChange(chip);
                  setShowFormatSelector(true);
                }}
                className="px-3 py-1 bg-stone-950 hover:bg-stone-800 border border-stone-800 rounded-xl text-stone-300 hover:text-white transition-all text-[11px]"
              >
                "{chip}"
              </button>
            ))}
          </div>
        </form>

        {/* 2. FORMAT SELECTOR STEP */}
        {showFormatSelector && (
          <div className="p-6 bg-stone-950 border border-amber-500/40 rounded-2xl space-y-4 animate-fade-in">
            <div className="flex items-center justify-between font-mono text-xs border-b border-stone-800 pb-3">
              <span className="font-bold text-amber-400 uppercase tracking-widest flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                HOW SHOULD I ANSWER THIS FOR YOU, JIJI?
              </span>
              <span className="text-stone-400">Detected: {getFormatLabel(detectedFormat)}</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
              {formatCards.map(fc => (
                <button
                  key={fc.mode}
                  onClick={() => executeGeneration(query, fc.mode)}
                  className={`p-3 rounded-xl border text-left flex flex-col justify-between transition-all transform hover:scale-105 active:scale-95 ${
                    detectedFormat === fc.mode
                      ? 'bg-amber-500/20 border-amber-500 text-amber-200 font-bold shadow-md'
                      : 'bg-stone-900 border-stone-800 text-stone-300 hover:border-stone-700'
                  }`}
                >
                  <span className="font-mono text-xs font-bold block truncate">{fc.label}</span>
                  <span className="text-[10px] text-stone-400 font-sans">{fc.sub}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 3. GENERATED ANSWER WORKSPACE */}
      {loading && (
        <div className="p-8 bg-stone-900 border border-stone-800 rounded-3xl text-center space-y-4 animate-pulse">
          <Sparkles className="w-8 h-8 text-amber-400 animate-spin mx-auto" />
          <h3 className="font-mono text-sm text-amber-300 font-bold uppercase">
            SEARCHING 451 TEXTBOOK PAGES...
          </h3>
          <p className="text-xs text-stone-400 font-mono">
            {JIJI_PERSONALITY.thinking.reassurance}
          </p>
        </div>
      )}

      {currentResponse && !loading && (
        <div className="bg-stone-900 border border-stone-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl animate-fade-in">
          {/* Answer Card Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-800 pb-4">
            <div>
              <span className="font-mono text-xs text-amber-400 font-bold uppercase">
                {currentResponse.detectedFormat || 'EXAM ANSWER'}
              </span>
              <h2 className="text-xl font-serif font-bold text-white mt-0.5">
                "{activeQuery}"
              </h2>
            </div>

            {/* Instant Format Switcher */}
            <div className="flex items-center gap-1.5 font-mono text-xs overflow-x-auto no-scrollbar">
              <span className="text-stone-500 text-[10px] uppercase font-bold">Switch:</span>
              {(['2marks', '4marks', 'short', 'long'] as AnswerFormatMode[]).map(fmt => (
                <button
                  key={fmt}
                  onClick={() => executeGeneration(activeQuery, fmt)}
                  className={`px-3 py-1.5 rounded-xl border text-[11px] font-bold transition-all ${
                    selectedFormat === fmt
                      ? 'bg-teal-500 text-slate-950 border-teal-400'
                      : 'bg-stone-950 text-stone-300 border-stone-800 hover:border-stone-700'
                  }`}
                >
                  {fmt === '2marks' && '2 MARKS'}
                  {fmt === '4marks' && '4 MARKS'}
                  {fmt === 'short' && '250 WORDS'}
                  {fmt === 'long' && '450 WORDS'}
                </button>
              ))}
            </div>
          </div>

          {/* Main Answer Content */}
          <div className="text-stone-200 text-sm leading-relaxed space-y-4 font-sans whitespace-pre-wrap">
            {currentResponse.answer}
          </div>

          {/* Key Points & Scholars */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-stone-800 text-xs">
            <div className="space-y-1.5">
              <span className="font-mono text-[10px] text-teal-400 uppercase font-bold">Textbook Key Points</span>
              <ul className="space-y-1 text-stone-300">
                {currentResponse.keyPoints.map((kp, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="text-teal-400">•</span>
                    <span>{kp}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-1.5">
              <span className="font-mono text-[10px] text-amber-400 uppercase font-bold">Important Scholars</span>
              <div className="flex flex-wrap gap-1.5">
                {currentResponse.importantScholars.map((sch, idx) => (
                  <span key={idx} className="px-2.5 py-1 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-300 font-mono text-[11px]">
                    {sch}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Source Citation & Actions */}
          <div className="p-4 bg-stone-950 border border-stone-800 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 font-mono text-xs text-stone-300">
              <BookOpen className="w-4 h-4 text-teal-400" />
              <span>
                Unit {currentResponse.unit}: {currentResponse.unitTitle} · Pages {currentResponse.sourcePages.join('–')}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCopy}
                className="px-4 py-2 bg-stone-900 hover:bg-stone-800 border border-stone-800 rounded-xl font-mono text-xs text-stone-300 flex items-center gap-1.5 transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'COPIED ✓' : 'COPY'}</span>
              </button>

              <button
                onClick={() => {
                  setPdfPage(currentResponse.sourcePages[0] || 17);
                  setPdfOpen(true);
                }}
                className="px-4 py-2 bg-teal-500 hover:bg-teal-600 text-slate-950 font-extrabold rounded-xl font-mono text-xs flex items-center gap-1.5 shadow-md transition-all"
              >
                <span>[ View Source ]</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Follow-up Prompt Chips */}
          <div className="pt-2 space-y-2 border-t border-stone-800">
            <span className="font-mono text-[10px] text-stone-400 uppercase font-bold">Ask Follow-Up:</span>
            <div className="flex flex-wrap gap-2 font-mono text-xs">
              {[
                "Make this easier",
                "Give me a 2-mark version",
                "Give me a 4-mark version",
                "Expand to 450 words",
                "Give me an example",
                "Explain like I'm new to this",
                "Ask another question"
              ].map((fu, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    if (fu === "Make this easier" || fu === "Explain like I'm new to this") {
                      executeGeneration(activeQuery, 'simple');
                    } else if (fu === "Give me a 2-mark version") {
                      executeGeneration(activeQuery, '2marks');
                    } else if (fu === "Give me a 4-mark version") {
                      executeGeneration(activeQuery, '4marks');
                    } else if (fu === "Expand to 450 words") {
                      executeGeneration(activeQuery, 'long');
                    } else {
                      setQuery(`Give an example for: ${activeQuery}`);
                      setShowFormatSelector(true);
                    }
                  }}
                  className="px-3 py-1.5 bg-stone-950 hover:bg-stone-800 border border-stone-800 rounded-xl text-stone-300 text-[11px] transition-colors"
                >
                  [ {fu} ]
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 4. RECENT QUESTIONS HISTORY */}
      {recentQuestions.length > 0 && (
        <div className="bg-stone-900 border border-stone-800 rounded-3xl p-6 space-y-4 shadow-xl">
          <h3 className="font-serif font-bold text-base text-white border-b border-stone-800 pb-3 flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-400" />
            <span>Recent Questions</span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-xs">
            {recentQuestions.map(rq => (
              <button
                key={rq.id}
                onClick={() => {
                  setActiveQuery(rq.prompt);
                  setSelectedFormat(rq.format);
                  setCurrentResponse(rq.response);
                }}
                className="p-3.5 bg-stone-950 hover:bg-stone-800 border border-stone-800 rounded-2xl text-left flex justify-between items-center transition-colors"
              >
                <div className="space-y-0.5 truncate">
                  <span className="text-stone-200 font-bold block truncate">{rq.prompt}</span>
                  <span className="text-[10px] text-teal-400">{getFormatLabel(rq.format)}</span>
                </div>
                <span className="text-[10px] text-stone-500">{rq.timestamp}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Embedded PDF Viewer Modal */}
      <PDFViewerModal
        isOpen={pdfOpen}
        onClose={() => setPdfOpen(false)}
        initialPage={pdfPage}
      />
    </div>
  );
}
