"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, ArrowRight, ShieldAlert } from 'lucide-react';
import { JIJI_PERSONALITY } from '@/lib/jiji-personality';

interface OpeningAnimationProps {
  onComplete: () => void;
}

export function OpeningAnimation({ onComplete }: OpeningAnimationProps) {
  const [step, setStep] = useState<number>(1);

  useEffect(() => {
    const t1 = setTimeout(() => setStep(2), 900);
    const t2 = setTimeout(() => setStep(3), 1900);
    const t3 = setTimeout(() => setStep(4), 2800);
    const t4 = setTimeout(() => setStep(5), 3700);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950 text-slate-100 font-sans p-6 overflow-hidden select-none">
      {/* Background radial glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(13,148,136,0.15),transparent_70%)] pointer-events-none" />

      {/* Top Skip Button */}
      <button
        onClick={onComplete}
        className="absolute top-6 right-6 font-mono text-xs text-stone-400 hover:text-amber-300 bg-stone-900/80 px-4 py-2 rounded-full border border-stone-800 transition-all hover:scale-105 z-20"
      >
        {JIJI_PERSONALITY.intro.skipBtn} →
      </button>

      <div className="relative z-10 max-w-xl w-full text-center">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <div className="w-12 h-12 mx-auto rounded-full bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-teal-400">
                <Sparkles className="w-6 h-6 animate-spin" />
              </div>
              <p className="font-mono text-sm uppercase tracking-widest text-teal-400">
                {JIJI_PERSONALITY.intro.step1}
              </p>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <p className="font-mono text-sm uppercase tracking-widest text-amber-400">
                {JIJI_PERSONALITY.intro.step2}
              </p>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="space-y-4"
            >
              <p className="font-mono text-base font-bold text-stone-300 tracking-wider">
                {JIJI_PERSONALITY.intro.step3}
              </p>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <p className="font-mono text-lg font-extrabold text-rose-400 tracking-widest">
                {JIJI_PERSONALITY.intro.step4}
              </p>
            </motion.div>
          )}

          {step >= 5 && (
            <motion.div
              key="step5"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-6"
            >
              <div className="space-y-1">
                <span className="font-mono text-xs text-amber-400 tracking-widest uppercase font-bold">
                  🧿 PERSONAL PREPARATION PLATFORM
                </span>
                <h1 className="text-5xl md:text-7xl font-extrabold font-serif tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-teal-300 to-amber-400">
                  {JIJI_PERSONALITY.intro.brandTitle}
                </h1>
                <p className="font-mono text-xs text-stone-400 uppercase tracking-widest pt-2">
                  "451 pages. Jiji has entered the chat."
                </p>
              </div>

              <div className="pt-4">
                <button
                  onClick={onComplete}
                  className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-teal-500 to-amber-500 hover:from-teal-600 hover:to-amber-600 text-slate-950 font-extrabold text-base rounded-full shadow-2xl transition-all transform hover:scale-105 active:scale-95"
                >
                  <span>{JIJI_PERSONALITY.intro.resolution}</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
