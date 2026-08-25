"use client";

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { Sparkles, MessageSquare, Volume2, ShieldCheck, Zap, BookOpen, AlertCircle, RefreshCw, X } from 'lucide-react';
import { JIJI_PERSONALITY, getRandomItem, HumourLevel } from '@/lib/jiji-personality';

export type RimmuState = 
  | 'idle'
  | 'listening'
  | 'thinking'
  | 'pointing'
  | 'facepalm'
  | 'celebrating'
  | 'confused'
  | 'reading';

interface RimmuCharacterProps {
  state?: RimmuState;
  customMessage?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'hero';
  showPassModal?: boolean;
}

export function RimmuCharacter({
  state = 'idle',
  customMessage,
  className = '',
  size = 'md',
  showPassModal = false,
}: RimmuCharacterProps) {
  const [isOpenPass, setIsOpenPass] = useState(false);
  const [currentSpeech, setCurrentSpeech] = useState<string>('');
  const [humourLevel, setHumourLevel] = useState<HumourLevel>('Jiji Mode');

  useEffect(() => {
    if (customMessage) {
      setCurrentSpeech(customMessage);
      return;
    }

    switch (state) {
      case 'listening':
        setCurrentSpeech(JIJI_PERSONALITY.mic.startGreeting);
        break;
      case 'thinking':
        setCurrentSpeech(JIJI_PERSONALITY.thinking.reassurance);
        break;
      case 'celebrating':
        setCurrentSpeech(getRandomItem(JIJI_PERSONALITY.correctMcq));
        break;
      case 'facepalm':
      case 'confused':
        setCurrentSpeech(getRandomItem(JIJI_PERSONALITY.wrongMcq));
        break;
      case 'reading':
        setCurrentSpeech("Reading page 18... Easton says hi.");
        break;
      default:
        setCurrentSpeech(getRandomItem(JIJI_PERSONALITY.greetings));
        break;
    }
  }, [state, customMessage]);

  const sizeClasses = {
    sm: 'w-16 h-16',
    md: 'w-24 h-24',
    lg: 'w-36 h-36',
    hero: 'w-48 h-48 md:w-64 md:h-64',
  };

  const getBadgeColor = () => {
    switch (state) {
      case 'listening': return 'bg-emerald-500 text-white';
      case 'thinking': return 'bg-amber-500 text-white';
      case 'celebrating': return 'bg-teal-600 text-white';
      case 'facepalm': return 'bg-rose-500 text-white';
      default: return 'bg-slate-900 text-amber-400';
    }
  };

  return (
    <div className={`relative inline-flex flex-col items-center select-none ${className}`}>
      {/* Speech Bubble */}
      {currentSpeech && (
        <div className="absolute -top-14 z-20 max-w-xs px-3.5 py-1.5 bg-slate-900 text-amber-300 font-sans text-xs font-semibold rounded-2xl shadow-xl border border-amber-500/30 backdrop-blur-md animate-bounce-short whitespace-nowrap">
          <span>{currentSpeech}</span>
          <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-slate-900 rotate-45 border-r border-b border-amber-500/30"></div>
        </div>
      )}

      {/* Character Avatar Container */}
      <div 
        onClick={() => setIsOpenPass(true)}
        className={`group relative cursor-pointer rounded-full p-1.5 bg-gradient-to-tr from-amber-500 via-teal-500 to-slate-900 shadow-2xl transition-all duration-300 hover:scale-105 ${sizeClasses[size]}`}
      >
        <div className="relative w-full h-full rounded-full overflow-hidden border-2 border-white/80 bg-slate-900">
          <Image
            src="/rimmu-face.png"
            alt="Rimmu - Jiji's Guide"
            fill
            className="object-cover object-top transition-transform duration-500 group-hover:scale-110"
            priority
          />
          
          {/* Animated Expression Overlay */}
          {state === 'thinking' && (
            <div className="absolute inset-0 bg-amber-500/20 backdrop-blur-[1px] flex items-center justify-center animate-pulse">
              <RefreshCw className="w-8 h-8 text-amber-300 animate-spin" />
            </div>
          )}

          {state === 'listening' && (
            <div className="absolute inset-0 bg-emerald-500/20 flex items-center justify-center">
              <span className="w-4 h-4 rounded-full bg-emerald-400 animate-ping" />
            </div>
          )}

          {state === 'celebrating' && (
            <div className="absolute inset-0 bg-teal-500/20 flex items-center justify-center">
              <Sparkles className="w-8 h-8 text-amber-300 animate-bounce" />
            </div>
          )}
        </div>

        {/* Status Indicator Badge */}
        <span className={`absolute bottom-0 right-0 px-2 py-0.5 text-[10px] font-mono font-bold uppercase rounded-full border border-white shadow-md ${getBadgeColor()}`}>
          RIMMU-01
        </span>
      </div>

      {/* Guide Pass Modal */}
      {isOpenPass && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-md bg-stone-900 border-2 border-amber-500/40 rounded-3xl p-6 text-stone-100 shadow-2xl overflow-hidden font-sans">
            {/* Background Grid Pattern */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:16px_16px] pointer-events-none" />

            <button 
              onClick={() => setIsOpenPass(false)}
              className="absolute top-4 right-4 p-2 text-stone-400 hover:text-white rounded-full bg-stone-800/80 transition-colors z-10"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Pass Header */}
            <div className="flex items-center justify-between border-b border-stone-800 pb-3 mb-5">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-amber-400" />
                <span className="font-mono text-xs uppercase tracking-widest text-amber-400 font-bold">
                  {JIJI_PERSONALITY.guidePass.passTitle}
                </span>
              </div>
              <span className="flex items-center gap-1.5 text-[11px] font-mono text-emerald-400 bg-emerald-950/60 px-2.5 py-1 rounded-full border border-emerald-500/30">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                {JIJI_PERSONALITY.guidePass.status}
              </span>
            </div>

            {/* Main Pass Info */}
            <div className="flex items-start gap-4 mb-6">
              <div className="relative w-20 h-20 rounded-2xl overflow-hidden border-2 border-amber-400/50 flex-shrink-0 shadow-lg bg-slate-900">
                <Image
                  src="/rimmu-face.png"
                  alt="Rimmu Avatar"
                  fill
                  className="object-cover object-top"
                />
              </div>
              <div className="space-y-1">
                <h3 className="text-xl font-bold font-serif text-white tracking-wide">
                  RIMMU-01
                </h3>
                <p className="text-xs font-mono text-teal-400 font-semibold">
                  {JIJI_PERSONALITY.guidePass.role}
                </p>
                <p className="text-xs text-stone-400 leading-relaxed pt-1 italic">
                  "{JIJI_PERSONALITY.guidePass.description}"
                </p>
              </div>
            </div>

            {/* Metadata Fields */}
            <div className="space-y-2.5 bg-stone-950/60 border border-stone-800 rounded-2xl p-4 font-mono text-xs mb-5">
              <div className="flex justify-between items-center border-b border-stone-800/80 pb-2">
                <span className="text-stone-400 uppercase tracking-wider">Shift</span>
                <span className="font-semibold text-stone-200">{JIJI_PERSONALITY.guidePass.shift}</span>
              </div>
              <div className="flex justify-between items-center border-b border-stone-800/80 pb-2">
                <span className="text-stone-400 uppercase tracking-wider">Salary</span>
                <span className="font-semibold text-stone-200">{JIJI_PERSONALITY.guidePass.salary}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-stone-400 uppercase tracking-wider">Source Material</span>
                <span className="font-semibold text-teal-400">Political Sociology of India (451 Pages)</span>
              </div>
            </div>

            {/* Action button */}
            <button
              onClick={() => setIsOpenPass(false)}
              className="w-full py-3 bg-gradient-to-r from-amber-500 to-teal-600 hover:from-amber-600 hover:to-teal-700 text-stone-950 font-bold rounded-xl text-sm transition-all transform active:scale-95 shadow-lg"
            >
              Resume Study Session with Rimmu →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
