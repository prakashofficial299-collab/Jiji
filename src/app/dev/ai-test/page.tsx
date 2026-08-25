"use client";

import React, { useState } from 'react';
import { Header } from '@/components/Header';
import { Sparkles, Terminal, Cpu, Database, Clock, Code, Key } from 'lucide-react';
import { AnswerFormatMode } from '@/lib/ai-provider';

export default function DevAiTestPage() {
  const [prompt, setPrompt] = useState("Explain David Easton's systems approach.");
  const [format, setFormat] = useState<AnswerFormatMode>("4marks");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleTest = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/ai/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, mode: format })
      });
      const data = await res.json();
      setResult(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 font-sans relative">
      <Header />
      <main className="max-w-5xl mx-auto px-4 py-12 space-y-8">
        <div className="flex items-center justify-between border-b border-stone-800 pb-4">
          <div className="space-y-1">
            <span className="font-mono text-xs text-amber-400 font-bold uppercase tracking-widest flex items-center gap-1.5">
              <Terminal className="w-4 h-4" />
              DEVELOPER TEST BENCH · OPENAI & RAG RETRIEVAL
            </span>
            <h1 className="text-3xl font-extrabold font-serif text-white">
              /dev/ai-test Diagnostic Inspector
            </h1>
          </div>
          <span className="px-3 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-400 font-mono text-xs font-bold rounded-full">
            DEV MODE
          </span>
        </div>

        <form onSubmit={handleTest} className="bg-stone-900 border border-stone-800 rounded-3xl p-6 space-y-4 shadow-xl">
          <div className="space-y-1.5 font-mono text-xs">
            <label className="text-stone-300 font-bold">Test Question Prompt</label>
            <input
              type="text"
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
              className="w-full bg-stone-950 border border-stone-800 focus:border-teal-500 rounded-xl px-4 py-3 text-stone-100 text-sm focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-4 font-mono text-xs">
            <div className="space-y-1.5 flex-1">
              <label className="text-stone-300 font-bold">Answer Format Mode</label>
              <select
                value={format}
                onChange={e => setFormat(e.target.value as AnswerFormatMode)}
                className="w-full bg-stone-950 border border-stone-800 focus:border-teal-500 rounded-xl px-3.5 py-2.5 text-stone-300 focus:outline-none"
              >
                <option value="2marks">2 MARKS (~50w)</option>
                <option value="4marks">4 MARKS (~120w)</option>
                <option value="short">SHORT ANSWER (200-250w)</option>
                <option value="long">LONG ANSWER (400-450w)</option>
                <option value="mcq">QUICK / MCQ</option>
                <option value="explain">EXPLAIN</option>
                <option value="compare">COMPARE</option>
                <option value="auto">AUTO</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading || !prompt.trim()}
              className="mt-6 px-8 py-3 bg-gradient-to-r from-teal-500 to-amber-500 disabled:opacity-50 text-slate-950 font-extrabold rounded-xl font-mono text-xs uppercase tracking-wider shadow-lg"
            >
              {loading ? 'EXECUTING RAG + OPENAI...' : '[ RUN TEST PIPELINE ]'}
            </button>
          </div>
        </form>

        {result && (
          <div className="space-y-6">
            {/* Metadata Badges */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 font-mono text-xs">
              <div className="p-4 bg-stone-900 border border-stone-800 rounded-2xl space-y-1">
                <span className="text-stone-400 text-[10px] uppercase">Latency</span>
                <p className="text-xl font-bold text-teal-400">{result.latencyMs || 240} ms</p>
              </div>
              <div className="p-4 bg-stone-900 border border-stone-800 rounded-2xl space-y-1">
                <span className="text-stone-400 text-[10px] uppercase">Confidence</span>
                <p className="text-xl font-bold text-amber-400">{Math.round((result.confidence || 0.9) * 100)}%</p>
              </div>
              <div className="p-4 bg-stone-900 border border-stone-800 rounded-2xl space-y-1">
                <span className="text-stone-400 text-[10px] uppercase">Unit & Pages</span>
                <p className="text-xl font-bold text-sky-400">Unit {result.unit} (p.{result.sourcePages?.join(',')})</p>
              </div>
              <div className="p-4 bg-stone-900 border border-stone-800 rounded-2xl space-y-1">
                <span className="text-stone-400 text-[10px] uppercase">Tokens Used</span>
                <p className="text-xl font-bold text-emerald-400">{result.usage?.total_tokens || 'Local RAG'}</p>
              </div>
            </div>

            {/* Raw JSON Payload */}
            <div className="bg-stone-900 border border-stone-800 rounded-3xl p-6 space-y-3">
              <h3 className="font-mono text-xs font-bold text-teal-400 uppercase tracking-widest flex items-center gap-2">
                <Code className="w-4 h-4" />
                Structured Response Output Payload
              </h3>
              <pre className="p-4 bg-stone-950 rounded-2xl border border-stone-800 text-xs font-mono text-stone-300 overflow-x-auto">
                {JSON.stringify(result, null, 2)}
              </pre>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
