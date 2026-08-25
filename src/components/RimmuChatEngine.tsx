"use client";

import React, { useState, useRef, useEffect } from 'react';
import { 
  Sparkles, 
  Mic, 
  Send, 
  Paperclip, 
  Image as ImageIcon, 
  Copy, 
  RotateCcw, 
  Check, 
  FileText, 
  X, 
  ExternalLink,
  BookOpen,
  Zap,
  HelpCircle,
  Volume2,
  Table as TableIcon
} from 'lucide-react';
import { RimmuCharacter, RimmuState } from '@/components/RimmuCharacter';
import { SourceViewerModal } from '@/components/SourceViewerModal';
import { 
  Notebook, 
  ChatMessage, 
  ChatCitation, 
  ChatAttachment,
  searchNotebookSources 
} from '@/lib/notebook-engine';
import { playAud1, playAud2, playBothSounds } from '@/lib/sound-effects';
import { JIJI_PERSONALITY } from '@/lib/jiji-personality';

interface RimmuChatEngineProps {
  activeNotebook: Notebook | null;
  activeSourceIds: string[];
  messages: ChatMessage[];
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  onUploadFile: (file: File) => void;
}

export function RimmuChatEngine({
  activeNotebook,
  activeSourceIds,
  messages,
  setMessages,
  onUploadFile
}: RimmuChatEngineProps) {
  const [inputQuery, setInputQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  // Attachments preview state
  const [attachments, setAttachments] = useState<ChatAttachment[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Rimmu character state
  const [rimmuState, setRimmuState] = useState<RimmuState>('idle');
  const [rimmuMsg, setRimmuMsg] = useState("Hey Jiji 👋 What are we working on today?");

  // Source Viewer Modal State
  const [viewerOpen, setViewerOpen] = useState(false);
  const [activeCitation, setActiveCitation] = useState<ChatCitation | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Drag & Drop Handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      handleProcessFile(file);
    }
  };

  const handleProcessFile = (file: File) => {
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const dataUrl = ev.target?.result as string;
        setAttachments(prev => [
          ...prev,
          { name: file.name, type: 'image', dataUrl }
        ]);
      };
      reader.readAsDataURL(file);
    } else {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const text = (ev.target?.result as string) || '';
        setAttachments(prev => [
          ...prev,
          { name: file.name, type: 'file', text }
        ]);
      };
      reader.readAsText(file);
    }
    // Also add to notebook sources library
    onUploadFile(file);
  };

  // Web Speech Recognition (Microphone)
  const handleMicClick = () => {
    if (typeof window === 'undefined') return;
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Speech Recognition API is not supported in this browser.");
      return;
    }

    if (isListening) {
      setIsListening(false);
      setRimmuState('idle');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    setIsListening(true);
    setRimmuState('listening');
    setRimmuMsg("Listening... speak your question now!");

    recognition.onresult = (event: any) => {
      const transcript = Array.from(event.results)
        .map((result: any) => result[0].transcript)
        .join('');
      setInputQuery(transcript);
    };

    recognition.onerror = () => {
      setIsListening(false);
      setRimmuState('facepalm');
      setRimmuMsg("Couldn't hear clearly. Try typing!");
    };

    recognition.onend = () => {
      setIsListening(false);
      setRimmuState('pointing');
      setRimmuMsg("Voice captured! Ready to send.");
    };

    recognition.start();
  };

  // Main Submit Handler (Streaming Chat Response)
  const handleSendMessage = async (queryText: string, fmt?: string) => {
    const finalPrompt = queryText.trim();
    if ((!finalPrompt && attachments.length === 0) || loading || !activeNotebook) return;

    playBothSounds();

    // Construct User Message
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: finalPrompt || (attachments.length > 0 ? "Analyze attached file/image" : "Question"),
      attachments: [...attachments],
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    if (!fmt) {
      setInputQuery('');
      setAttachments([]);
    }

    setLoading(true);
    setRimmuState('thinking');
    setRimmuMsg("Rimmu is synthesizing answer...");

    // Create Assistant Placeholder Message for Streaming
    const assistantMsgId = `assistant-${Date.now()}`;
    const assistantMsg: ChatMessage = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      transformationFmt: fmt
    };

    setMessages(prev => [...prev, assistantMsg]);

    // RAG Source Retrieval (Conditional: only for source/textbook queries, not casual chat)
    const isCasual = /^(hi|hello|hey|yo|sup|who are you|what is your name|tell me a joke|joke|how are you|good morning|good evening|what is 2 \+ 2|what is 2\+2|2\+2|2 \* 2|25 \* 4|25x4)$/i.test(finalPrompt.trim());

    let sourcesContext = "";
    let citations: ChatCitation[] = [];

    if (!isCasual && attachments.length === 0 && activeNotebook) {
      const retrievedChunks = searchNotebookSources(activeNotebook.id, finalPrompt, activeSourceIds, 4);
      if (retrievedChunks.length > 0) {
        sourcesContext = retrievedChunks.map(c => `[Source: ${c.filename}, Page ${c.page_number}]:\n${c.text}`).join('\n\n---\n\n');
        citations = retrievedChunks.map(c => ({
          sourceId: c.source_id,
          filename: c.filename,
          pageNumber: c.page_number,
          section: c.section,
          excerpt: c.text.slice(0, 160) + "..."
        }));
      }
    }

    try {
      const res = await fetch('/api/chat/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: finalPrompt,
          history: messages,
          sourcesContext,
          attachments,
          transformationFmt: fmt
        })
      });

      if (!res.ok || !res.body) {
        throw new Error("Failed to connect to streaming server.");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let streamedContent = '';

      setRimmuState('reading');
      setRimmuMsg("Answering your question...");

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        streamedContent += chunk;

        // Update assistant message state incrementally
        setMessages(prev => prev.map(m => {
          if (m.id === assistantMsgId) {
            return {
              ...m,
              content: streamedContent,
              citations
            };
          }
          return m;
        }));
      }

      setRimmuState('pointing');
      setRimmuMsg(fmt ? `Transformed into ${fmt.toUpperCase()}!` : "Here is what your sources say, Jiji.");
      playAud1();
    } catch (err) {
      console.error(err);
      setMessages(prev => prev.map(m => {
        if (m.id === assistantMsgId) {
          return {
            ...m,
            content: "Rimmu couldn't reach the AI right now. Please verify your connection or try again.",
            citations
          };
        }
        return m;
      }));
      setRimmuState('facepalm');
      setRimmuMsg("Rimmu ran into a hiccup. Click Regenerate to retry.");
      playAud2();
    } finally {
      setLoading(false);
    }
  };

  const handleCopyText = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleOpenCitation = (cit: ChatCitation) => {
    setActiveCitation(cit);
    setViewerOpen(true);
  };

  return (
    <div 
      className="flex-1 flex flex-col h-full bg-stone-950 text-stone-100 font-sans relative overflow-hidden"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Drag & Drop Visual Overlay */}
      {isDragging && (
        <div className="absolute inset-0 z-50 bg-teal-500/20 backdrop-blur-sm border-4 border-dashed border-teal-400 flex flex-col items-center justify-center space-y-3 p-6 pointer-events-none">
          <div className="w-16 h-16 rounded-full bg-teal-500/20 flex items-center justify-center text-teal-300 animate-bounce">
            <Paperclip className="w-8 h-8" />
          </div>
          <p className="text-xl font-bold font-serif text-white">DROP FILES HERE TO ATTACH</p>
          <span className="font-mono text-xs text-teal-200">PDF, DOCX, TXT, MD, CSV, PNG, JPG, WEBP</span>
        </div>
      )}

      {/* TOP HEADER BANNER */}
      <div className="p-4 bg-stone-900/80 border-b border-stone-800 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <RimmuCharacter state={rimmuState} size="sm" />
          <div>
            <h1 className="text-lg font-serif font-bold text-white tracking-tight flex items-center gap-2">
              <span>What are we working on, Jiji?</span>
              <Sparkles className="w-4 h-4 text-amber-400" />
            </h1>
            <p className="text-xs font-mono text-stone-400">{rimmuMsg}</p>
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-2 font-mono text-xs text-stone-400">
          <span className="px-2.5 py-1 bg-stone-950 border border-stone-800 rounded-lg text-teal-300 font-bold">
            {activeNotebook?.title || "Political Sociology"}
          </span>
        </div>
      </div>

      {/* CHAT MESSAGES SCROLL AREA */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
        {messages.length === 0 ? (
          <div className="max-w-2xl mx-auto py-12 text-center space-y-6">
            <div className="w-20 h-20 mx-auto rounded-full bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-teal-400 shadow-2xl">
              <Sparkles className="w-10 h-10 animate-pulse" />
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-serif font-extrabold text-white">
                Hey Jiji 👋 What are we working on?
              </h2>
              <p className="text-sm font-sans text-stone-400 max-w-md mx-auto leading-relaxed">
                Ask anything about your notes, upload PDFs/images, request exam mark formats, or speech query Rimmu!
              </p>
            </div>

            {/* Quick Starter Pills */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg mx-auto font-mono text-xs text-left">
              <button
                onClick={() => handleSendMessage("Explain political socialization in simple terms.")}
                className="p-3 bg-stone-900 border border-stone-800 hover:border-amber-500/50 rounded-2xl text-stone-300 hover:text-white transition-all hover:scale-102 flex items-center gap-2.5"
              >
                <Zap className="w-4 h-4 text-amber-400 shrink-0" />
                <span>"Explain political socialization."</span>
              </button>
              <button
                onClick={() => handleSendMessage("What are David Easton's 4 inputs and outputs?")}
                className="p-3 bg-stone-900 border border-stone-800 hover:border-teal-500/50 rounded-2xl text-stone-300 hover:text-white transition-all hover:scale-102 flex items-center gap-2.5"
              >
                <BookOpen className="w-4 h-4 text-teal-400 shrink-0" />
                <span>"Easton's Systems Approach."</span>
              </button>
              <button
                onClick={() => handleSendMessage("Give me a 4-mark answer on Almond's 7 functions.")}
                className="p-3 bg-stone-900 border border-stone-800 hover:border-sky-500/50 rounded-2xl text-stone-300 hover:text-white transition-all hover:scale-102 flex items-center gap-2.5"
              >
                <HelpCircle className="w-4 h-4 text-sky-400 shrink-0" />
                <span>"4-mark answer on Almond."</span>
              </button>
              <button
                onClick={() => handleSendMessage("Generate 5 practice MCQs from my notebook.")}
                className="p-3 bg-stone-900 border border-stone-800 hover:border-emerald-500/50 rounded-2xl text-stone-300 hover:text-white transition-all hover:scale-102 flex items-center gap-2.5"
              >
                <TableIcon className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>"Generate 5 practice MCQs."</span>
              </button>
            </div>
          </div>
        ) : (
          messages.map(msg => (
            <div
              key={msg.id}
              className={`flex flex-col space-y-2 ${
                msg.role === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              {/* Message Header */}
              <div className="flex items-center gap-2 font-mono text-[10px] text-stone-400">
                <span>{msg.role === 'user' ? 'Jiji' : 'Rimmu AI'}</span>
                <span>•</span>
                <span>{msg.timestamp}</span>
              </div>

              {/* Message Body Bubble */}
              <div
                className={`max-w-3xl rounded-3xl p-4 sm:p-5 shadow-xl font-sans leading-relaxed text-sm space-y-3 ${
                  msg.role === 'user'
                    ? 'bg-amber-500 text-stone-950 font-medium rounded-br-none'
                    : 'bg-stone-900 border border-stone-800 text-stone-100 rounded-bl-none'
                }`}
              >
                {/* User Attachments Preview */}
                {msg.attachments && msg.attachments.length > 0 && (
                  <div className="flex flex-wrap gap-2 pb-2">
                    {msg.attachments.map((att, idx) => (
                      <div key={idx} className="p-2 bg-stone-950/40 rounded-xl border border-stone-800 text-xs flex items-center gap-2">
                        {att.type === 'image' && att.dataUrl ? (
                          <img src={att.dataUrl} alt={att.name} className="w-12 h-12 object-cover rounded-lg" />
                        ) : (
                          <FileText className="w-4 h-4 text-amber-400" />
                        )}
                        <span className="truncate max-w-[140px] font-mono text-[11px]">{att.name}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Formatted Markdown Content */}
                <div className="whitespace-pre-wrap space-y-2">
                  {msg.content}
                </div>

                {/* Citations Footer */}
                {msg.citations && msg.citations.length > 0 && (
                  <div className="pt-3 border-t border-stone-800 space-y-1.5 font-mono text-xs">
                    <span className="text-[10px] text-amber-400 font-bold uppercase tracking-wider block">
                      SOURCE CITATIONS:
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {msg.citations.map((cit, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleOpenCitation(cit)}
                          className="px-2.5 py-1 bg-stone-950 hover:bg-stone-800 border border-stone-700 rounded-lg text-teal-300 hover:text-white flex items-center gap-1.5 transition-all text-[11px]"
                        >
                          <FileText className="w-3 h-3 text-teal-400" />
                          <span>[{cit.filename} · Page {cit.pageNumber}]</span>
                          <ExternalLink className="w-3 h-3 text-stone-400" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Action Toolbar for Assistant Response */}
              {msg.role === 'assistant' && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1 font-mono text-xs text-stone-400">
                  <button
                    onClick={() => handleCopyText(msg.id, msg.content)}
                    className="p-1.5 hover:bg-stone-800 rounded-lg transition-colors flex items-center gap-1 text-stone-300 hover:text-white"
                  >
                    {copiedId === msg.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span className="text-[10px]">Copy</span>
                  </button>

                  <button
                    onClick={() => handleSendMessage(messages[messages.length - 2]?.content || "Explain again")}
                    className="p-1.5 hover:bg-stone-800 rounded-lg transition-colors flex items-center gap-1 text-stone-300 hover:text-white"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span className="text-[10px]">Regenerate</span>
                  </button>

                  <span className="text-stone-700">|</span>

                  {/* Format Transformation Quick Actions */}
                  <button
                    onClick={() => handleSendMessage(messages[messages.length - 2]?.content || "", "2marks")}
                    className="px-2 py-0.5 bg-stone-900 hover:bg-amber-500/20 border border-stone-800 rounded text-[10px] text-amber-300 font-bold"
                  >
                    2 MARKS
                  </button>
                  <button
                    onClick={() => handleSendMessage(messages[messages.length - 2]?.content || "", "4marks")}
                    className="px-2 py-0.5 bg-stone-900 hover:bg-teal-500/20 border border-stone-800 rounded text-[10px] text-teal-300 font-bold"
                  >
                    4 MARKS
                  </button>
                  <button
                    onClick={() => handleSendMessage(messages[messages.length - 2]?.content || "", "200-250w")}
                    className="px-2 py-0.5 bg-stone-900 hover:bg-sky-500/20 border border-stone-800 rounded text-[10px] text-sky-300 font-bold"
                  >
                    200-250 W
                  </button>
                  <button
                    onClick={() => handleSendMessage(messages[messages.length - 2]?.content || "", "400-450w")}
                    className="px-2 py-0.5 bg-stone-900 hover:bg-emerald-500/20 border border-stone-800 rounded text-[10px] text-emerald-300 font-bold"
                  >
                    400-450 W
                  </button>
                  <button
                    onClick={() => handleSendMessage(messages[messages.length - 2]?.content || "", "mcqs")}
                    className="px-2 py-0.5 bg-stone-900 hover:bg-rose-500/20 border border-stone-800 rounded text-[10px] text-rose-300 font-bold"
                  >
                    MCQs
                  </button>
                  <button
                    onClick={() => handleSendMessage(messages[messages.length - 2]?.content || "", "simplify")}
                    className="px-2 py-0.5 bg-stone-900 hover:bg-purple-500/20 border border-stone-800 rounded text-[10px] text-purple-300 font-bold"
                  >
                    SIMPLIFY
                  </button>
                </div>
              )}
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* ATTACHMENT PREVIEWS & INPUT BAR */}
      <div className="p-4 bg-stone-900 border-t border-stone-800 space-y-3">
        {/* Attachment Previews */}
        {attachments.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1 pb-2 border-b border-stone-800">
            {attachments.map((att, idx) => (
              <div key={idx} className="relative p-2 bg-stone-950 rounded-xl border border-stone-800 flex items-center gap-2 text-xs font-mono">
                {att.type === 'image' && att.dataUrl ? (
                  <img src={att.dataUrl} alt={att.name} className="w-8 h-8 object-cover rounded-md" />
                ) : (
                  <FileText className="w-4 h-4 text-amber-400" />
                )}
                <span className="truncate max-w-[120px] text-stone-200">{att.name}</span>
                <button
                  onClick={() => setAttachments(prev => prev.filter((_, i) => i !== idx))}
                  className="p-1 hover:text-rose-400 text-stone-500 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Input Controls */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage(inputQuery);
          }}
          className="flex items-center gap-2 bg-stone-950 border border-stone-800 focus-within:border-teal-500/60 rounded-2xl p-2 shadow-inner transition-all"
        >
          {/* File Attach Button */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="p-2 text-stone-400 hover:text-amber-400 hover:bg-stone-900 rounded-xl transition-all"
            title="Attach Document (PDF, DOCX, TXT, MD, CSV)"
          >
            <Paperclip className="w-5 h-5" />
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={(e) => {
              if (e.target.files?.[0]) handleProcessFile(e.target.files[0]);
            }}
            accept=".pdf,.docx,.txt,.md,.csv,.json"
            className="hidden"
          />

          {/* Image Upload Button */}
          <button
            type="button"
            onClick={() => imageInputRef.current?.click()}
            className="p-2 text-stone-400 hover:text-teal-400 hover:bg-stone-900 rounded-xl transition-all"
            title="Upload Image (PNG, JPG, WEBP)"
          >
            <ImageIcon className="w-5 h-5" />
          </button>
          <input
            type="file"
            ref={imageInputRef}
            onChange={(e) => {
              if (e.target.files?.[0]) handleProcessFile(e.target.files[0]);
            }}
            accept="image/*"
            className="hidden"
          />

          {/* Speech Mic Button */}
          <button
            type="button"
            onClick={handleMicClick}
            className={`p-2 rounded-xl transition-all ${
              isListening
                ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40 animate-pulse'
                : 'text-stone-400 hover:text-sky-400 hover:bg-stone-900'
            }`}
            title="Speak Question (Microphone Speech-to-Text)"
          >
            <Mic className="w-5 h-5" />
          </button>

          {/* Text Input Field */}
          <input
            type="text"
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            placeholder="Ask anything... (paste text, images, or documents)"
            disabled={loading}
            className="flex-1 bg-transparent text-sm text-stone-100 placeholder-stone-500 focus:outline-none px-2 font-sans"
          />

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading || (!inputQuery.trim() && attachments.length === 0)}
            className="px-4 py-2.5 bg-gradient-to-r from-amber-500 to-teal-500 hover:from-amber-600 hover:to-teal-600 disabled:opacity-40 text-stone-950 font-bold text-xs font-mono uppercase rounded-xl transition-all transform active:scale-95 flex items-center gap-1.5 shadow-md shrink-0"
          >
            <span>SEND</span>
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>

      {/* Interactive Source Viewer Modal */}
      {activeCitation && (
        <SourceViewerModal
          isOpen={viewerOpen}
          onClose={() => setViewerOpen(false)}
          citation={activeCitation}
        />
      )}
    </div>
  );
}
