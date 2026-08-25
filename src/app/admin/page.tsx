"use client";

import React, { useState } from 'react';
import { Header } from '@/components/Header';
import { Sliders, Database, Key, Cpu, ShieldCheck, Check, RefreshCw, Layers } from 'lucide-react';

export default function AdminPage() {
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState('gpt-4o-mini');
  const [saved, setSaved] = useState(false);
  const [reindexing, setReindexing] = useState(false);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 font-sans relative">
      <Header />
      <main className="max-w-5xl mx-auto px-4 py-12 space-y-8">
        <div className="flex items-center justify-between border-b border-stone-800 pb-4">
          <div className="space-y-1">
            <span className="font-mono text-xs text-teal-400 font-bold uppercase">
              ADMIN CONTROL CENTER
            </span>
            <h1 className="text-3xl font-extrabold font-serif text-white">
              System Settings & Ingestion Panel
            </h1>
          </div>
          <span className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-mono text-xs font-bold rounded-full">
            ● SYSTEM HEALTHY
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Config Form */}
          <div className="lg:col-span-7 bg-stone-900 border border-stone-800 rounded-3xl p-6 space-y-6 shadow-xl">
            <h3 className="text-lg font-bold font-serif text-white border-b border-stone-800 pb-3 flex items-center gap-2">
              <Cpu className="w-5 h-5 text-teal-400" />
              <span>AI Model & Provider Config</span>
            </h3>

            <form onSubmit={handleSaveSettings} className="space-y-4 font-mono text-xs">
              <div className="space-y-1.5">
                <label className="text-stone-300 font-bold flex items-center gap-1.5">
                  <Key className="w-3.5 h-3.5 text-amber-400" />
                  <span>OpenAI API Key (Optional)</span>
                </label>
                <input
                  type="password"
                  value={apiKey}
                  onChange={e => setApiKey(e.target.value)}
                  placeholder="sk-proj-..."
                  className="w-full bg-stone-950 border border-stone-800 focus:border-teal-500 rounded-xl px-3.5 py-2.5 text-stone-100 placeholder-stone-600 focus:outline-none"
                />
                <p className="text-[10px] text-stone-500 italic">
                  Leave blank to use internal zero-latency RAG synthesis fallback engine.
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="text-stone-300 font-bold">Target AI Model</label>
                <select
                  value={model}
                  onChange={e => setModel(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-800 focus:border-teal-500 rounded-xl px-3.5 py-2.5 text-stone-100 focus:outline-none"
                >
                  <option value="gpt-4o-mini">gpt-4o-mini (Recommended - Fast)</option>
                  <option value="gpt-4o">gpt-4o (High precision)</option>
                  <option value="claude-3-5-sonnet">claude-3-5-sonnet</option>
                  <option value="local-rag">Internal Grounded RAG Engine</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-teal-500 to-amber-500 text-slate-950 font-bold rounded-xl uppercase tracking-wider shadow-lg hover:scale-102 transition-all"
              >
                {saved ? "SAVED ✓" : "[ Save Configurations ]"}
              </button>
            </form>
          </div>

          {/* Right Column: Database Status */}
          <div className="lg:col-span-5 bg-stone-900 border border-stone-800 rounded-3xl p-6 space-y-6 shadow-xl">
            <h3 className="text-lg font-bold font-serif text-white border-b border-stone-800 pb-3 flex items-center gap-2">
              <Database className="w-5 h-5 text-amber-400" />
              <span>RAG Vector & Text Database</span>
            </h3>

            <div className="space-y-3 font-mono text-xs">
              <div className="p-3 bg-stone-950 rounded-xl border border-stone-800 flex justify-between">
                <span className="text-stone-400">Total Pages Parsed</span>
                <span className="text-teal-400 font-bold">451 Pages</span>
              </div>
              <div className="p-3 bg-stone-950 rounded-xl border border-stone-800 flex justify-between">
                <span className="text-stone-400">Semantic Chunks</span>
                <span className="text-amber-400 font-bold">617 Chunks</span>
              </div>
              <div className="p-3 bg-stone-950 rounded-xl border border-stone-800 flex justify-between">
                <span className="text-stone-400">Syllabus Units</span>
                <span className="text-stone-200 font-bold">12 Units</span>
              </div>
              <div className="p-3 bg-stone-950 rounded-xl border border-stone-800 flex justify-between">
                <span className="text-stone-400">Question Bank</span>
                <span className="text-emerald-400 font-bold">20 Questions</span>
              </div>
            </div>

            <button
              onClick={() => {
                setReindexing(true);
                setTimeout(() => setReindexing(false), 2000);
              }}
              className="w-full py-3 bg-stone-950 hover:bg-stone-800 border border-stone-800 text-stone-200 font-mono text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-all"
            >
              <RefreshCw className={`w-4 h-4 ${reindexing ? 'animate-spin text-amber-400' : ''}`} />
              <span>{reindexing ? 'Re-indexing 451 Pages...' : '[ Re-index Textbook PDF ]'}</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
