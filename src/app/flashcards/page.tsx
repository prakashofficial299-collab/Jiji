"use client";

import React, { useState } from 'react';
import { Header } from '@/components/Header';
import { RimmuCharacter } from '@/components/RimmuCharacter';
import { BrainCircuit, RotateCcw, Check, Flame, Sparkles } from 'lucide-react';
import { JIJI_PERSONALITY } from '@/lib/jiji-personality';

const FLASHCARDS = [
  { id: 1, unit: 1, front: "Who defined political sociology as an 'interdisciplinary hybrid'?", back: "Giovanni Sartori", pages: [6] },
  { id: 2, unit: 1, front: "What is David Easton's core definition of politics?", back: "The authoritative allocation of values for a society", pages: [17] },
  { id: 3, unit: 1, front: "What are Gabriel Almond's 4 Input functions?", back: "1. Political Socialization & Recruitment\n2. Interest Articulation\n3. Interest Aggregation\n4. Political Communication", pages: [24] },
  { id: 4, unit: 2, front: "How did Hegel define civil society in 'Philosophy of Right'?", back: "The stage of difference intervening between family and state where private persons pursue material interest.", pages: [50] },
  { id: 5, unit: 3, front: "What is Rajeev Bhargava's concept of Indian secularism?", back: "Principled Distance — balancing state non-interference with contextually required intervention.", pages: [92] },
  { id: 6, unit: 5, front: "What are Max Weber's three ideal types of legitimate authority?", back: "1. Traditional Authority\n2. Charismatic Authority\n3. Legal-Rational Authority", pages: [170] },
];

export default function FlashcardsPage() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const card = FLASHCARDS[currentIndex];

  const handleNext = () => {
    setFlipped(false);
    setCurrentIndex(prev => (prev + 1) % FLASHCARDS.length);
  };

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 font-sans relative">
      <Header />
      <main className="max-w-4xl mx-auto px-4 py-12 space-y-8">
        <div className="flex items-center justify-between border-b border-stone-800 pb-4">
          <div className="space-y-1">
            <span className="font-mono text-xs text-amber-400 font-bold uppercase">
              {JIJI_PERSONALITY.revisionTitle}
            </span>
            <h1 className="text-3xl font-extrabold font-serif text-white">
              Spaced Repetition Flashcards
            </h1>
          </div>
          <span className="font-mono text-xs text-stone-400">
            Card {currentIndex + 1} of {FLASHCARDS.length}
          </span>
        </div>

        {/* Flashcard Flip Component */}
        <div className="flex flex-col items-center space-y-6">
          <div
            onClick={() => setFlipped(!flipped)}
            className="w-full max-w-xl h-80 bg-stone-900 border-2 border-stone-800 hover:border-amber-500/40 rounded-3xl p-8 shadow-2xl cursor-pointer flex flex-col justify-between transition-all transform hover:scale-102 relative overflow-hidden"
          >
            <div className="flex justify-between items-center font-mono text-xs text-stone-400">
              <span>Unit {card.unit}</span>
              <span className="text-amber-400 font-bold">{flipped ? 'ANSWER (BACK)' : 'QUESTION (FRONT)'}</span>
            </div>

            <div className="text-center my-auto space-y-3">
              <p className="text-xl sm:text-2xl font-bold font-serif text-white leading-relaxed">
                {flipped ? card.back : card.front}
              </p>
              {!flipped && (
                <p className="text-xs font-mono text-stone-500">[ Click card to flip ]</p>
              )}
            </div>

            <div className="font-mono text-[11px] text-teal-400 text-right">
              Textbook Page {card.pages.join(', ')}
            </div>
          </div>

          <button
            onClick={handleNext}
            className="px-8 py-3.5 bg-teal-500 hover:bg-teal-600 text-slate-950 font-extrabold rounded-2xl font-mono text-xs uppercase tracking-wider shadow-lg transition-all"
          >
            [ Next Flashcard → ]
          </button>
        </div>
      </main>
    </div>
  );
}
