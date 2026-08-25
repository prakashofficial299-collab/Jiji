"use client";

import React, { useState } from 'react';
import { Header } from '@/components/Header';
import { RimmuCharacter } from '@/components/RimmuCharacter';
import { BookOpen, CheckCircle2, ChevronRight, Sparkles, GraduationCap } from 'lucide-react';
import { JIJI_PERSONALITY } from '@/lib/jiji-personality';

const TUTORIAL_STEPS = [
  { step: 1, title: "Basic Concept", desc: "Political sociology examines the linkages between political events and the wider social context. Society is the necessary prerequisite for politics." },
  { step: 2, title: "Interdisciplinary Hybrid", desc: "Giovanni Sartori explicitly called political sociology 'an interdisciplinary hybrid' combining variables from both sociology and political science." },
  { step: 3, title: "David Easton's Systems Approach", desc: "Easton defined the political system as 'a set of interactions' and politics as 'the authoritative allocation of values for a society'." },
  { step: 4, title: "Inputs: Demands & Supports", desc: "Inputs give the political system dynamic energy. Demands are expressions of opinion; Supports provide systemic persistence through taxes, laws, and obedience." },
  { step: 5, title: "Conversion Process & Outputs", desc: "The political system converts inputs into outputs—authoritative decisions, legislation, and public policies." },
  { step: 6, title: "The Feedback Loop", desc: "Feedback channels response information from societal outcomes back to authorities, allowing the system to adjust to stress." },
  { step: 7, title: "Gabriel Almond's Structural Functionalism", desc: "Almond classified universal input functions (socialization, recruitment, articulation, aggregation, communication) and output functions (rule-making, application, adjudication)." },
  { step: 8, title: "Behavioural Revolution", desc: "Shifted focus from formal constitutions to individual political behavior, psychological motivations (Lasswell, Verba, Dahl), and survey data." },
  { step: 9, title: "Indian Secularism: Principled Distance", desc: "Rajeev Bhargava argues Indian secularism follows 'principled distance', balancing state non-interference with contextually required intervention." },
  { step: 10, title: "Quick Master Quiz", desc: "Congratulations Jiji! You've mastered the 10 core steps of Political Sociology. Ready for the full mock exam?" },
];

export default function TeachPage() {
  const [currentStep, setCurrentStep] = useState(0);

  const stepData = TUTORIAL_STEPS[currentStep];

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 font-sans relative">
      <Header />
      <main className="max-w-5xl mx-auto px-4 py-12 space-y-8">
        <div className="flex items-center justify-between border-b border-stone-800 pb-4">
          <div className="space-y-1">
            <span className="font-mono text-xs text-teal-400 font-bold uppercase">
              INTERACTIVE TUTOR MODE
            </span>
            <h1 className="text-3xl font-extrabold font-serif text-white">
              Teach Me: 10-Step Mastery
            </h1>
          </div>
          <span className="font-mono text-xs text-amber-400 font-bold">
            Step {stepData.step} of 10
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 bg-stone-900 border border-stone-800 rounded-3xl p-8 space-y-6 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-teal-500/20 text-teal-400 border border-teal-500/30 flex items-center justify-center font-mono font-bold">
                {stepData.step}
              </div>
              <h2 className="text-2xl font-bold font-serif text-white">{stepData.title}</h2>
            </div>

            <p className="text-stone-300 text-base leading-relaxed font-sans">{stepData.desc}</p>

            <div className="pt-6 border-t border-stone-800 flex justify-end">
              <button
                onClick={() => setCurrentStep(prev => Math.min(TUTORIAL_STEPS.length - 1, prev + 1))}
                disabled={currentStep === TUTORIAL_STEPS.length - 1}
                className="px-6 py-3 bg-gradient-to-r from-teal-500 to-amber-500 disabled:opacity-40 text-slate-950 font-bold rounded-2xl font-mono text-xs flex items-center gap-2 transition-all hover:scale-105"
              >
                <span>Continue Step →</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 bg-stone-900 border border-stone-800 rounded-3xl p-6 text-center space-y-4 shadow-xl">
            <RimmuCharacter size="lg" state="reading" customMessage={`Step ${stepData.step}: ${stepData.title}`} />
          </div>
        </div>
      </main>
    </div>
  );
}
