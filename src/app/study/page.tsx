"use client";

import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, 
  Mic, 
  Send, 
  BookOpen, 
  Copy, 
  Check, 
  ExternalLink, 
  HelpCircle, 
  Flame, 
  Brain, 
  Zap,
  Volume2
} from 'lucide-react';
import { Header } from '@/components/Header';
import { RimmuCharacter, RimmuState } from '@/components/RimmuCharacter';
import { PDFViewerModal } from '@/components/PDFViewerModal';
import { JIJI_PERSONALITY, getRandomItem } from '@/lib/jiji-personality';

interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  keyPoints?: string[];
  importantScholars?: string[];
  unit?: number;
  unitTitle?: string;
  sourcePages?: number[];
  detectedFormat?: string;
  jijiComment?: string;
}

export default function StudyAIPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-0',
      sender: 'ai',
      text: "Hello Jiji! I'm ready to study Political Sociology of India. Ask me any concept from the 451-page textbook (e.g., 'Explain Easton's systems approach' or 'What is the behavioural approach?').",
      keyPoints: ["451 Pages Indexed", "Page-level Citations", "Grounded RAG Engine"],
      importantScholars: ["David Easton", "Gabriel Almond", "S.M. Lipset"],
      unit: 1,
      unitTitle: "Introduction to Political Sociology",
      sourcePages: [17, 18, 19]
    }
  ]);

  const [inputQuery, setInputQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [rimmuState, setRimmuState] = useState<RimmuState>('idle');
  const [rimmuComment, setRimmuComment] = useState<string>('');
  const [isListening, setIsListening] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [pdfModalOpen, setPdfModalOpen] = useState(false);
  const [targetPage, setTargetPage] = useState(17);
  const [targetContext, setTargetContext] = useState('');

  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const quickPrompts = [
    { label: "Explain Simply", mode: "simple" },
    { label: "200–250 Word Answer", mode: "short" },
    { label: "400–450 Word Answer", mode: "long" },
    { label: "5 MCQs", mode: "mcq" },
    { label: "Key Points", mode: "points" },
    { label: "Likely Question", mode: "question" },
    { label: "Explain Like I'm New", mode: "newbie" },
    { label: "Revision Notes", mode: "notes" },
  ];

  const handleSend = async (queryText?: string, mode: string = 'general') => {
    const textToSend = queryText || inputQuery;
    if (!textToSend.trim() || loading) return;

    const userMsgId = `user-${Date.now()}`;
    const newMsg: ChatMessage = {
      id: userMsgId,
      sender: 'user',
      text: textToSend
    };

    setMessages(prev => [...prev, newMsg]);
    setInputQuery('');
    setLoading(true);
    setRimmuState('thinking');

    // Random Jiji humor for question detection
    if (textToSend.toLowerCase().includes('systems approach') || textToSend.length > 40) {
      setRimmuComment(getRandomItem(JIJI_PERSONALITY.questionDetected));
    } else {
      setRimmuComment(JIJI_PERSONALITY.thinking.reassurance);
    }

    try {
      const res = await fetch('/api/ai/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: textToSend, mode })
      });

      if (res.ok) {
        const data = await res.json();

        let formatBadge = "GENERAL RESPONSE";
        if (mode === 'short') formatBadge = "SHORT ANSWER (200–250 WORDS)";
        if (mode === 'long') formatBadge = "LONG ANSWER (400–450 WORDS)";
        if (mode === 'simple') formatBadge = "SIMPLE BREAKDOWN";
        if (mode === 'points') formatBadge = "TEXTBOOK KEY POINTS";

        const aiMsg: ChatMessage = {
          id: `ai-${Date.now()}`,
          sender: 'ai',
          text: data.answer,
          keyPoints: data.keyPoints,
          importantScholars: data.importantScholars,
          unit: data.unit,
          unitTitle: data.unitTitle,
          sourcePages: data.sourcePages,
          detectedFormat: formatBadge
        };

        setMessages(prev => [...prev, aiMsg]);
        setRimmuState('idle');
        setRimmuComment("Found it! Textbook citation attached.");
      }
    } catch (err) {
      console.error(err);
      setRimmuState('facepalm');
      setRimmuComment("Oops. Something broke. Try asking again, Jiji.");
    } finally {
      setLoading(false);
    }
  };

  const handleVoiceToggle = () => {
    if (isListening) {
      setIsListening(false);
      setRimmuState('idle');
      setRimmuComment(JIJI_PERSONALITY.mic.gotIt);
    } else {
      setIsListening(true);
      setRimmuState('listening');
      setRimmuComment(JIJI_PERSONALITY.mic.startGreeting);

      // Simulate browser speech recognition sample
      setTimeout(() => {
        setInputQuery("Explain David Easton's systems approach in political sociology.");
        setIsListening(false);
        setRimmuState('idle');
        setRimmuComment("Got it. Press send or pick an answer length.");
      }, 2800);
    }
  };

  const handleCopy = (msgId: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(msgId);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const openSourcePDF = (page: number, textSnippet?: string) => {
    setTargetPage(page);
    if (textSnippet) setTargetContext(textSnippet);
    setPdfModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 font-sans relative overflow-x-hidden">
      <Header 
        onOpenSearch={() => {
          setTargetPage(17);
          setPdfModalOpen(true);
        }}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left / Main Chat Column */}
        <div className="lg:col-span-8 flex flex-col h-[calc(100vh-140px)] bg-stone-900 border border-stone-800 rounded-3xl shadow-2xl overflow-hidden">
          {/* Top Quick Actions Bar */}
          <div className="p-3 bg-stone-950 border-b border-stone-800 overflow-x-auto no-scrollbar flex items-center gap-2">
            <span className="text-[10px] font-mono uppercase text-amber-400 font-bold px-2 whitespace-nowrap">
              Format:
            </span>
            {quickPrompts.map(p => (
              <button
                key={p.mode}
                onClick={() => {
                  if (inputQuery.trim()) {
                    handleSend(inputQuery, p.mode);
                  } else {
                    handleSend("Explain the core features of Political Sociology in India", p.mode);
                  }
                }}
                className="px-3 py-1.5 bg-stone-900 hover:bg-teal-950 hover:text-teal-300 border border-stone-800 hover:border-teal-500/40 rounded-xl text-xs font-mono font-semibold whitespace-nowrap transition-all transform active:scale-95"
              >
                [ {p.label} ]
              </button>
            ))}
          </div>

          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
            {messages.map(msg => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                {msg.sender === 'user' ? (
                  <div className="max-w-xl bg-teal-600 text-slate-950 font-medium px-5 py-3.5 rounded-3xl rounded-tr-sm text-sm shadow-md">
                    {msg.text}
                  </div>
                ) : (
                  <div className="max-w-2xl w-full bg-stone-950 border border-stone-800 rounded-3xl p-5 space-y-4 shadow-xl">
                    {/* Header info */}
                    <div className="flex items-center justify-between border-b border-stone-800/80 pb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-teal-500/20 border border-teal-500/30 flex items-center justify-center text-teal-400">
                          <Sparkles className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <span className="font-serif font-bold text-sm text-white block">
                            Political Sociology AI Answer
                          </span>
                          {msg.detectedFormat && (
                            <span className="font-mono text-[10px] text-amber-400 uppercase font-bold">
                              {msg.detectedFormat}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Copy Action Button */}
                      <button
                        onClick={() => handleCopy(msg.id, msg.text)}
                        className="px-3 py-1 bg-stone-900 hover:bg-stone-800 border border-stone-800 rounded-xl font-mono text-xs text-stone-300 flex items-center gap-1.5 transition-colors"
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            <span className="text-emerald-400 font-bold">COPIED ✓</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>COPY ANSWER</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* Main Answer Content */}
                    <div className="text-stone-200 text-sm leading-relaxed space-y-3 font-sans whitespace-pre-wrap">
                      {msg.text}
                    </div>

                    {/* Key Points & Scholars */}
                    {((msg.keyPoints && msg.keyPoints.length > 0) || (msg.importantScholars && msg.importantScholars.length > 0)) && (
                      <div className="pt-3 border-t border-stone-800/80 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        {msg.keyPoints && (
                          <div className="space-y-1.5">
                            <span className="font-mono text-[10px] text-stone-400 uppercase font-bold">Key Points</span>
                            <ul className="space-y-1">
                              {msg.keyPoints.map((kp, idx) => (
                                <li key={idx} className="flex items-start gap-1.5 text-stone-300">
                                  <span className="text-teal-400">•</span>
                                  <span>{kp}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {msg.importantScholars && msg.importantScholars.length > 0 && (
                          <div className="space-y-1.5">
                            <span className="font-mono text-[10px] text-amber-400 uppercase font-bold">Important Scholars</span>
                            <div className="flex flex-wrap gap-1.5">
                              {msg.importantScholars.map((sch, idx) => (
                                <span key={idx} className="px-2 py-0.5 bg-amber-500/10 border border-amber-500/30 rounded-lg text-amber-300 font-mono text-[11px]">
                                  {sch}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Source Citation & PDF Link */}
                    {msg.unit && msg.sourcePages && (
                      <div className="p-3 bg-stone-900 border border-stone-800 rounded-2xl flex items-center justify-between">
                        <div className="flex items-center gap-2 text-xs font-mono">
                          <BookOpen className="w-4 h-4 text-teal-400" />
                          <span className="text-stone-300">
                            Unit {msg.unit} ({msg.unitTitle}) · Pages {msg.sourcePages.join('–')}
                          </span>
                        </div>

                        <button
                          onClick={() => openSourcePDF(msg.sourcePages![0], msg.text.slice(0, 200))}
                          className="px-3 py-1.5 bg-teal-500 hover:bg-teal-600 text-slate-950 font-bold rounded-xl text-xs font-mono flex items-center gap-1.5 transition-all transform active:scale-95 shadow-md"
                        >
                          <span>[ View Source ]</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-3 p-4 bg-stone-950 border border-stone-800 rounded-2xl max-w-sm">
                <Sparkles className="w-5 h-5 text-amber-400 animate-spin" />
                <span className="font-mono text-xs text-amber-300 font-bold">
                  {getRandomItem(JIJI_PERSONALITY.loadingPool)}
                </span>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Bottom Chat Input Bar */}
          <div className="p-4 bg-stone-950 border-t border-stone-800 space-y-3">
            <div className="flex items-center gap-2">
              {/* Mic Voice Button */}
              <button
                onClick={handleVoiceToggle}
                className={`p-3 rounded-2xl border transition-all flex items-center gap-2 font-mono text-xs font-bold ${
                  isListening
                    ? 'bg-rose-500 text-white border-rose-400 animate-pulse'
                    : 'bg-stone-900 text-teal-400 border-stone-800 hover:border-teal-500/50'
                }`}
                title="Talk to Jiji AI"
              >
                <Mic className="w-4 h-4" />
                <span className="hidden sm:inline">
                  {isListening ? JIJI_PERSONALITY.mic.listening : JIJI_PERSONALITY.mic.buttonLabel}
                </span>
              </button>

              <input
                type="text"
                value={inputQuery}
                onChange={e => setInputQuery(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSend()}
                placeholder="Ask anything about Political Sociology..."
                className="flex-1 bg-stone-900 border border-stone-800 focus:border-teal-500/50 rounded-2xl px-4 py-3 text-sm text-stone-100 placeholder-stone-500 focus:outline-none transition-colors"
              />

              <button
                onClick={() => handleSend()}
                disabled={!inputQuery.trim() || loading}
                className="p-3 bg-gradient-to-r from-teal-500 to-amber-500 disabled:opacity-50 text-slate-950 font-bold rounded-2xl hover:scale-105 active:scale-95 transition-all shadow-md"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Right Sidebar Column: Rimmu Companion & Quick Topics */}
        <div className="lg:col-span-4 space-y-6">
          {/* Rimmu Companion Widget */}
          <div className="bg-stone-900 border border-stone-800 rounded-3xl p-6 text-center space-y-4 shadow-xl">
            <RimmuCharacter 
              size="lg" 
              state={rimmuState} 
              customMessage={rimmuComment}
            />
            <div>
              <h3 className="font-serif font-bold text-lg text-white">Rimmu Companion</h3>
              <p className="text-xs font-mono text-teal-400">Jiji's Academic Survival Officer</p>
            </div>
            <p className="text-xs text-stone-400 leading-relaxed italic">
              "{JIJI_PERSONALITY.guidePass.description}"
            </p>
          </div>

          {/* Textbook Units Quick Jump */}
          <div className="bg-stone-900 border border-stone-800 rounded-3xl p-6 space-y-4 shadow-xl">
            <h3 className="font-serif font-bold text-base text-white border-b border-stone-800 pb-3 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-amber-400" />
              <span>Syllabus Units</span>
            </h3>
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {[
                { u: 1, title: "Introduction to Political Sociology" },
                { u: 2, title: "Civil Society and Citizenship" },
                { u: 3, title: "Religion, Ethnicity and Politics" },
                { u: 4, title: "Political Modernization & Socialization" },
                { u: 5, title: "Power and Authority" },
                { u: 6, title: "Role of Conflict and Consensus" },
                { u: 7, title: "Political Culture & Participation" },
                { u: 8, title: "Gender and Politics" },
                { u: 9, title: "Political Culture & National Building" },
                { u: 10, title: "Political Stability & Violence" },
                { u: 11, title: "Socio-Political Change" },
                { u: 12, title: "Globalization & Indian Culture" },
              ].map(unit => (
                <button
                  key={unit.u}
                  onClick={() => handleSend(`Explain key concepts in Unit ${unit.u}: ${unit.title}`)}
                  className="w-full p-2.5 bg-stone-950 hover:bg-stone-800 border border-stone-800 rounded-xl text-left text-xs font-mono flex items-center justify-between transition-colors"
                >
                  <span className="text-stone-300 font-semibold truncate">U{unit.u}. {unit.title}</span>
                  <Sparkles className="w-3.5 h-3.5 text-teal-400 flex-shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* PDF Viewer Modal */}
      <PDFViewerModal
        isOpen={pdfModalOpen}
        onClose={() => setPdfModalOpen(false)}
        initialPage={targetPage}
        contextText={targetContext}
      />
    </div>
  );
}
