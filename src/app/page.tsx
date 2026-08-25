"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Play, 
  Sparkles, 
  HelpCircle, 
  RotateCcw, 
  Flame, 
  TrendingUp, 
  CheckCircle2, 
  AlertTriangle, 
  ArrowRight,
  BookOpen,
  Target,
  Brain,
  ShieldCheck
} from 'lucide-react';
import { Header } from '@/components/Header';
import { OpeningAnimation } from '@/components/OpeningAnimation';
import { NotebookLMView } from '@/components/NotebookLMView';
import { Kuchi } from '@/components/Kuchi';
import { PDFViewerModal } from '@/components/PDFViewerModal';
import { JIJI_PERSONALITY, getRandomItem, HumourLevel } from '@/lib/jiji-personality';

export default function HomePage() {
  const [showAnimation, setShowAnimation] = useState<boolean>(false);
  const [humourLevel, setHumourLevel] = useState<HumourLevel>('Jiji Mode');
  const [pdfModalOpen, setPdfModalOpen] = useState(false);
  const [pdfPage, setPdfPage] = useState(17);

  useEffect(() => {
    const hasSeen = sessionStorage.getItem('jiji_has_seen_intro');
    if (!hasSeen) {
      setShowAnimation(true);
    }
  }, []);

  const handleAnimationComplete = () => {
    sessionStorage.setItem('jiji_has_seen_intro', 'true');
    setShowAnimation(false);
  };

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 font-sans selection:bg-teal-500 selection:text-stone-950 relative overflow-x-hidden">
      {/* Opening Intro Animation */}
      {showAnimation && (
        <OpeningAnimation onComplete={handleAnimationComplete} />
      )}

      {/* Background Grid Pattern */}
      <div className="fixed inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(13,148,136,0.12),transparent_60%)] pointer-events-none" />

      {/* Header */}
      <Header 
        humourLevel={humourLevel}
        onHumourChange={setHumourLevel}
        onOpenSearch={() => {
          setPdfPage(17);
          setPdfModalOpen(true);
        }}
      />

      {/* Secret Flying Companion Kuchi */}
      <Kuchi chance={0.35} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-12 relative z-10">
        {/* 1. PRIMARY CORE ARCHITECTURE: DYNAMIC SOURCE-GROUNDED AI NOTEBOOK */}
        <section>
          <NotebookLMView />
        </section>

        {/* 2. SECONDARY QUICK ACTIONS CARDS */}
        <section className="space-y-4 pt-4 border-t border-stone-800/80">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold font-serif text-white tracking-tight flex items-center gap-2">
              <Target className="w-5 h-5 text-teal-400" />
              <span>More Preparation Tools for Jiji</span>
            </h2>
            <span className="font-mono text-xs text-stone-400">Exams, Practice, & Weak Areas</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Card 1: Start Mock Test */}
            <Link
              href="/exam"
              className="group relative bg-stone-900 border-2 border-amber-500/40 hover:border-amber-400 rounded-3xl p-6 shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center font-bold text-xl group-hover:scale-110 transition-transform">
                  <Play className="w-6 h-6 fill-amber-400" />
                </div>
                <h3 className="text-lg font-bold font-serif text-white group-hover:text-amber-300 transition-colors">
                  Full 20-Question Mock Test
                </h3>
                <p className="text-xs text-stone-400 leading-relaxed font-sans">
                  Timed simulation: 10 MCQs, 6 Short (250w), 4 Long (450w) with auto-save & detailed AI rubric evaluation.
                </p>
              </div>
              <div className="pt-4 flex items-center justify-between font-mono text-xs text-amber-400 font-bold">
                <span>START SIMULATION</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>

            {/* Card 2: Practice Questions */}
            <Link
              href="/practice"
              className="group relative bg-stone-900 border-2 border-stone-800 hover:border-stone-700 rounded-3xl p-6 shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-stone-800 text-stone-200 border border-stone-700 flex items-center justify-center font-bold text-xl group-hover:scale-110 transition-transform">
                  <HelpCircle className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold font-serif text-white group-hover:text-stone-200 transition-colors">
                  Targeted Practice
                </h3>
                <p className="text-xs text-stone-400 leading-relaxed font-sans">
                  Filter questions by syllabus unit, difficulty, or format. Instant evaluation and feedback.
                </p>
              </div>
              <div className="pt-4 flex items-center justify-between font-mono text-xs text-stone-300 font-bold">
                <span>QUICK PRACTICE</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>

            {/* Card 3: Review Weak Areas */}
            <Link
              href="/practice?mode=weakness"
              className="group relative bg-stone-900 border-2 border-rose-500/40 hover:border-rose-400 rounded-3xl p-6 shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center justify-center font-bold text-xl group-hover:scale-110 transition-transform">
                  <RotateCcw className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold font-serif text-white group-hover:text-rose-300 transition-colors">
                  Review Weak Areas
                </h3>
                <p className="text-xs text-stone-400 leading-relaxed font-sans">
                  {JIJI_PERSONALITY.weakTopicsHeader} Auto-generated questions targeting your past mistakes.
                </p>
              </div>
              <div className="pt-4 flex items-center justify-between font-mono text-xs text-rose-400 font-bold">
                <span>FIX WEAK TOPICS</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          </div>
        </section>

        {/* 3. PERFORMANCE METRICS & TOPIC BREAKDOWN */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Progress Overview Card */}
          <div className="lg:col-span-7 bg-stone-900 border border-stone-800 rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-stone-800 pb-4">
              <div>
                <h3 className="text-lg font-bold font-serif text-white">Jiji's Academic Performance</h3>
                <p className="text-xs font-mono text-stone-400">Tracked across all practice & notebook conversations</p>
              </div>
              <div className="px-3 py-1 bg-teal-500/10 border border-teal-500/30 rounded-xl font-mono text-xs text-teal-300 font-bold">
                OVERALL: 78%
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 bg-stone-950 rounded-2xl border border-stone-800 space-y-1">
                <span className="font-mono text-[10px] text-stone-400 uppercase">MCQ Accuracy</span>
                <p className="text-2xl font-bold font-mono text-amber-400">84%</p>
                <span className="text-[10px] text-emerald-400">High Confidence</span>
              </div>
              <div className="p-4 bg-stone-950 rounded-2xl border border-stone-800 space-y-1">
                <span className="font-mono text-[10px] text-stone-400 uppercase">Short Answers</span>
                <p className="text-2xl font-bold font-mono text-teal-400">76%</p>
                <span className="text-[10px] text-stone-400">200-250 Words</span>
              </div>
              <div className="p-4 bg-stone-950 rounded-2xl border border-stone-800 space-y-1">
                <span className="font-mono text-[10px] text-stone-400 uppercase">Long Answers</span>
                <p className="text-2xl font-bold font-mono text-sky-400">71%</p>
                <span className="text-[10px] text-stone-400">400-450 Words</span>
              </div>
              <div className="p-4 bg-stone-950 rounded-2xl border border-stone-800 space-y-1">
                <span className="font-mono text-[10px] text-stone-400 uppercase">Mock Tests</span>
                <p className="text-2xl font-bold font-mono text-emerald-400">3 Done</p>
                <span className="text-[10px] text-stone-400">Last: 117/150</span>
              </div>
            </div>

            {/* Visual Bar chart indicators */}
            <div className="space-y-3 pt-2">
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-stone-300">Political Sociology Foundations</span>
                  <span className="text-teal-400 font-bold">90%</span>
                </div>
                <div className="w-full h-2 bg-stone-950 rounded-full overflow-hidden">
                  <div className="h-full bg-teal-500 rounded-full" style={{ width: '90%' }} />
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-stone-300">Behavioural Approach (Lasswell, Verba)</span>
                  <span className="text-teal-400 font-bold">82%</span>
                </div>
                <div className="w-full h-2 bg-stone-950 rounded-full overflow-hidden">
                  <div className="h-full bg-teal-500 rounded-full" style={{ width: '82%' }} />
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-stone-300">David Easton's Systems Approach</span>
                  <span className="text-amber-400 font-bold">65%</span>
                </div>
                <div className="w-full h-2 bg-stone-950 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-500 rounded-full" style={{ width: '65%' }} />
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-stone-300">Structural Functionalism (Almond)</span>
                  <span className="text-rose-400 font-bold">58%</span>
                </div>
                <div className="w-full h-2 bg-stone-950 rounded-full overflow-hidden">
                  <div className="h-full bg-rose-500 rounded-full" style={{ width: '58%' }} />
                </div>
              </div>
            </div>
          </div>

          {/* Weakest vs Strongest Topics Card */}
          <div className="lg:col-span-5 bg-stone-900 border border-stone-800 rounded-3xl p-6 sm:p-8 space-y-6 flex flex-col justify-between">
            <div className="space-y-6">
              <h3 className="text-lg font-bold font-serif text-white border-b border-stone-800 pb-3">
                Topic Breakdown
              </h3>

              {/* Weakest Topics */}
              <div className="space-y-3">
                <span className="font-mono text-xs text-rose-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4" />
                  Weakest Topics (Needs Revision)
                </span>
                <div className="space-y-2">
                  <div className="p-3 bg-rose-950/30 border border-rose-500/30 rounded-xl flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-stone-200 block">Systems Approach</span>
                      <span className="text-[10px] text-stone-400 font-mono">Unit 1 · Inputs, Outputs, Feedback</span>
                    </div>
                    <span className="font-mono text-rose-400 font-bold">65%</span>
                  </div>
                  <div className="p-3 bg-rose-950/30 border border-rose-500/30 rounded-xl flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-stone-200 block">Structural Functionalism</span>
                      <span className="text-[10px] text-stone-400 font-mono">Unit 1 · Almond's 7 Functions</span>
                    </div>
                    <span className="font-mono text-rose-400 font-bold">58%</span>
                  </div>
                </div>
              </div>

              {/* Strongest Topics */}
              <div className="space-y-3 pt-2">
                <span className="font-mono text-xs text-emerald-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  Strongest Topics
                </span>
                <div className="space-y-2">
                  <div className="p-3 bg-emerald-950/30 border border-emerald-500/30 rounded-xl flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-stone-200 block">Meaning of Political Sociology</span>
                      <span className="text-[10px] text-stone-400 font-mono">Unit 1 · Sartori, Lipset Definitions</span>
                    </div>
                    <span className="font-mono text-emerald-400 font-bold">90%</span>
                  </div>
                  <div className="p-3 bg-emerald-950/30 border border-emerald-500/30 rounded-xl flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-stone-200 block">Behavioural Approach</span>
                      <span className="text-[10px] text-stone-400 font-mono">Unit 1 · Lasswell, Dahl</span>
                    </div>
                    <span className="font-mono text-emerald-400 font-bold">82%</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-stone-800">
              <Link
                href="/practice?mode=weakness"
                className="w-full py-3 bg-gradient-to-r from-amber-500 to-teal-500 hover:from-amber-600 hover:to-teal-600 text-stone-950 font-bold rounded-xl text-xs font-mono uppercase tracking-wider flex items-center justify-center gap-2 transition-all transform active:scale-95 shadow-lg"
              >
                <span>FIX MY WEAK AREAS</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* PDF Viewer Modal */}
      <PDFViewerModal
        isOpen={pdfModalOpen}
        onClose={() => setPdfModalOpen(false)}
        initialPage={pdfPage}
      />
    </div>
  );
}
