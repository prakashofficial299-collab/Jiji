"use client";

import React from 'react';
import Link from 'next/link';
import { Header } from '@/components/Header';
import { RimmuCharacter } from '@/components/RimmuCharacter';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { JIJI_PERSONALITY } from '@/lib/jiji-personality';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 font-sans flex flex-col justify-between relative">
      <Header />

      <main className="max-w-2xl mx-auto px-4 py-16 text-center space-y-8 my-auto">
        <RimmuCharacter size="lg" state="facepalm" customMessage={JIJI_PERSONALITY.error404.title} />

        <div className="space-y-3">
          <span className="font-mono text-xs text-rose-400 font-bold uppercase tracking-widest">
            ERROR 404
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold font-serif text-white">
            {JIJI_PERSONALITY.error404.title}
          </h1>
          <p className="text-sm text-stone-400 font-mono italic">
            "{JIJI_PERSONALITY.error404.subtitle}"
          </p>
        </div>

        <div className="pt-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-8 py-3.5 bg-teal-500 hover:bg-teal-600 text-slate-950 font-extrabold rounded-2xl font-mono text-xs uppercase tracking-wider shadow-xl transition-all transform hover:scale-105"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>[ TAKE ME BACK ]</span>
          </Link>
        </div>
      </main>

      <footer className="py-6 text-center font-mono text-xs text-stone-500 border-t border-stone-900">
        JUSTCHILLJIJI · 451 Pages Indexed
      </footer>
    </div>
  );
}
