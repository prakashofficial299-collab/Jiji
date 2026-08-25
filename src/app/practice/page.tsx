"use client";

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { 
  HelpCircle, 
  CheckCircle2, 
  XCircle, 
  Sparkles, 
  ArrowRight, 
  RotateCcw,
  BookOpen,
  Send,
  Check,
  Flame
} from 'lucide-react';
import { Header } from '@/components/Header';
import { RimmuCharacter, RimmuState } from '@/components/RimmuCharacter';
import { PDFViewerModal } from '@/components/PDFViewerModal';
import { filterQuestions, Question, evaluateUserAnswer, AnswerEvaluation } from '@/lib/question-bank';
import { JIJI_PERSONALITY, getRandomItem } from '@/lib/jiji-personality';
import { playCorrectSound, playWrongSound } from '@/lib/sound-effects';

function PracticeContent() {
  const searchParams = useSearchParams();
  const initialMode = searchParams.get('mode') || 'all';

  const [selectedType, setSelectedType] = useState<'MCQ' | 'Short Answer' | 'Long Answer' | 'All'>('All');
  const [selectedUnit, setSelectedUnit] = useState<number>(0);
  const [selectedDifficulty, setSelectedDifficulty] = useState<'Easy' | 'Medium' | 'Hard' | 'All'>('All');

  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedMcqOpt, setSelectedMcqOpt] = useState<string | null>(null);
  const [mcqSubmitted, setMcqSubmitted] = useState(false);

  const [essayAnswer, setEssayAnswer] = useState('');
  const [essayEvaluation, setEssayEvaluation] = useState<AnswerEvaluation | null>(null);
  const [evaluating, setEvaluating] = useState(false);

  const [rimmuState, setRimmuState] = useState<RimmuState>('idle');
  const [rimmuMsg, setRimmuMsg] = useState('');

  const [pdfModalOpen, setPdfModalOpen] = useState(false);

  useEffect(() => {
    loadQuestions();
  }, [selectedType, selectedUnit, selectedDifficulty]);

  const loadQuestions = () => {
    const qList = filterQuestions({
      type: selectedType === 'All' ? undefined : selectedType,
      unit: selectedUnit === 0 ? undefined : selectedUnit,
      difficulty: selectedDifficulty === 'All' ? undefined : selectedDifficulty,
      limit: 20
    });
    setQuestions(qList);
    setCurrentIndex(0);
    resetQuestionState();
  };

  const resetQuestionState = () => {
    setSelectedMcqOpt(null);
    setMcqSubmitted(false);
    setEssayAnswer('');
    setEssayEvaluation(null);
    setRimmuState('idle');
    setRimmuMsg('');
  };

  const currentQ = questions[currentIndex];

  const handleMcqSubmit = () => {
    if (!selectedMcqOpt || !currentQ) return;
    setMcqSubmitted(true);
    const isCorrect = selectedMcqOpt === currentQ.correct_answer;

    if (isCorrect) {
      playCorrectSound();
      setRimmuState('celebrating');
      setRimmuMsg(getRandomItem(JIJI_PERSONALITY.correctMcq));
    } else {
      playWrongSound();
      setRimmuState('facepalm');
      setRimmuMsg(getRandomItem(JIJI_PERSONALITY.wrongMcq));
    }
  };

  const handleEssaySubmit = async () => {
    if (!essayAnswer.trim() || !currentQ) return;
    setEvaluating(true);
    setRimmuState('thinking');

    try {
      const res = await fetch('/api/exam/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: currentQ, userAnswer: essayAnswer })
      });

      if (res.ok) {
        const ev = await res.json();
        setEssayEvaluation(ev);
        if (ev.score >= (currentQ.type === 'Short Answer' ? 7 : 11)) {
          playCorrectSound();
          setRimmuState('celebrating');
          setRimmuMsg("Jiji cooked!");
        } else {
          playWrongSound();
          setRimmuState('pointing');
          setRimmuMsg("Check the missing points, Jiji.");
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setEvaluating(false);
    }
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      resetQuestionState();
    }
  };

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 font-sans relative">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Header Title */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-stone-900 border border-stone-800 rounded-3xl p-6 shadow-xl">
          <div className="space-y-1">
            <span className="font-mono text-xs text-teal-400 font-bold uppercase tracking-widest">
              QUICK PRACTICE MODE
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold font-serif text-white">
              Targeted Question Practice
            </h1>
          </div>

          {/* Filter Dropdowns */}
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
            <select
              value={selectedType}
              onChange={e => setSelectedType(e.target.value as any)}
              className="bg-stone-950 border border-stone-800 rounded-xl px-3 py-2 text-stone-300 focus:outline-none"
            >
              <option value="All">All Formats</option>
              <option value="MCQ">MCQs</option>
              <option value="Short Answer">Short Answers (250w)</option>
              <option value="Long Answer">Long Answers (450w)</option>
            </select>

            <select
              value={selectedUnit}
              onChange={e => setSelectedUnit(parseInt(e.target.value, 10))}
              className="bg-stone-950 border border-stone-800 rounded-xl px-3 py-2 text-stone-300 focus:outline-none"
            >
              <option value={0}>All Syllabus Units</option>
              <option value={1}>Unit 1: Intro to Political Sociology</option>
              <option value={2}>Unit 2: Civil Society & Citizenship</option>
              <option value={3}>Unit 3: Religion, Ethnicity & Politics</option>
              <option value={4}>Unit 4: Modernization & Socialization</option>
              <option value={5}>Unit 5: Power & Authority</option>
              <option value={7}>Unit 7: Political Culture & Participation</option>
            </select>

            <select
              value={selectedDifficulty}
              onChange={e => setSelectedDifficulty(e.target.value as any)}
              className="bg-stone-950 border border-stone-800 rounded-xl px-3 py-2 text-stone-300 focus:outline-none"
            >
              <option value="All">All Difficulties</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>
        </div>

        {/* Practice Workspace */}
        {currentQ ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Main Question Card */}
            <div className="lg:col-span-8 bg-stone-900 border border-stone-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
              {/* Question Header */}
              <div className="flex items-center justify-between border-b border-stone-800 pb-4">
                <span className="font-mono text-xs text-amber-400 font-bold uppercase">
                  Question {currentIndex + 1} of {questions.length} · Unit {currentQ.unit}
                </span>
                <span className="px-2.5 py-1 bg-teal-500/10 text-teal-300 border border-teal-500/30 rounded-full font-mono text-xs">
                  {currentQ.type} ({currentQ.difficulty})
                </span>
              </div>

              <h2 className="text-xl sm:text-2xl font-bold font-serif text-white">
                {currentQ.question}
              </h2>

              {/* MCQ Mode */}
              {currentQ.type === 'MCQ' && (
                <div className="space-y-4 pt-2">
                  <div className="space-y-2.5">
                    {currentQ.options?.map((opt, oIdx) => {
                      const letter = String.fromCharCode(65 + oIdx);
                      const isSelected = selectedMcqOpt === letter;
                      const isCorrect = letter === currentQ.correct_answer;

                      let btnStyle = "bg-stone-950 border-stone-800 text-stone-300 hover:border-stone-700";
                      if (mcqSubmitted) {
                        if (isCorrect) btnStyle = "bg-emerald-950/60 border-emerald-500 text-emerald-200 font-bold";
                        else if (isSelected) btnStyle = "bg-rose-950/60 border-rose-500 text-rose-200 font-bold";
                      } else if (isSelected) {
                        btnStyle = "bg-amber-500/20 border-amber-500 text-amber-200 font-bold";
                      }

                      return (
                        <button
                          key={oIdx}
                          disabled={mcqSubmitted}
                          onClick={() => setSelectedMcqOpt(letter)}
                          className={`w-full p-4 rounded-2xl border text-left text-sm transition-all flex items-center justify-between ${btnStyle}`}
                        >
                          <span>{opt}</span>
                          {mcqSubmitted && isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
                          {mcqSubmitted && isSelected && !isCorrect && <XCircle className="w-5 h-5 text-rose-400" />}
                        </button>
                      );
                    })}
                  </div>

                  {!mcqSubmitted ? (
                    <button
                      disabled={!selectedMcqOpt}
                      onClick={handleMcqSubmit}
                      className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-teal-500 disabled:opacity-50 text-slate-950 font-extrabold rounded-2xl font-mono text-xs uppercase tracking-wider shadow-lg"
                    >
                      [ Submit Answer ]
                    </button>
                  ) : (
                    <div className="p-5 bg-stone-950 border border-stone-800 rounded-2xl space-y-3 font-sans">
                      <div className="flex items-center gap-2 text-xs font-mono font-bold text-amber-400">
                        <Sparkles className="w-4 h-4" />
                        <span>Textbook Explanation & Citation</span>
                      </div>
                      <p className="text-xs text-stone-300 leading-relaxed">{currentQ.explanation}</p>
                      <div className="text-[11px] font-mono text-teal-400">
                        Source: Unit {currentQ.unit} ({currentQ.unit_title}) · Pages {currentQ.source_pages.join(', ')}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Essay Practice Mode */}
              {currentQ.type !== 'MCQ' && (
                <div className="space-y-4 pt-2">
                  <textarea
                    rows={8}
                    value={essayAnswer}
                    onChange={e => setEssayAnswer(e.target.value)}
                    placeholder={`Type your ${currentQ.type} here... (${currentQ.expected_words})`}
                    className="w-full bg-stone-950 border border-stone-800 focus:border-teal-500 rounded-2xl p-4 text-sm text-stone-100 placeholder-stone-600 focus:outline-none leading-relaxed font-sans"
                  />

                  {!essayEvaluation ? (
                    <button
                      onClick={handleEssaySubmit}
                      disabled={!essayAnswer.trim() || evaluating}
                      className="w-full py-3.5 bg-teal-500 hover:bg-teal-600 disabled:opacity-50 text-slate-950 font-extrabold rounded-2xl font-mono text-xs uppercase tracking-wider shadow-lg"
                    >
                      {evaluating ? "[ AI EVALUATING... ]" : "[ Submit for AI Evaluation ]"}
                    </button>
                  ) : (
                    <div className="p-6 bg-stone-950 border border-stone-800 rounded-2xl space-y-4 font-sans">
                      <div className="flex items-center justify-between border-b border-stone-800 pb-3">
                        <div className="flex items-center gap-2">
                          <span className="text-2xl font-bold font-mono text-amber-400">
                            {essayEvaluation.score} / {currentQ.type === 'Short Answer' ? 10 : 15}
                          </span>
                          <span className="font-mono text-xs text-stone-400">({essayEvaluation.percentage}%)</span>
                        </div>
                        <span className="font-mono text-xs text-stone-400">Words: {essayEvaluation.wordCount}</span>
                      </div>

                      <div className="space-y-2 text-xs">
                        <span className="font-mono text-[10px] text-emerald-400 uppercase font-bold">Key Strengths</span>
                        <ul className="space-y-1 text-stone-300">
                          {essayEvaluation.keyStrengths.map((str, i) => (
                            <li key={i} className="flex items-center gap-1.5">
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                              <span>{str}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {essayEvaluation.missingPoints.length > 0 && (
                        <div className="space-y-2 text-xs">
                          <span className="font-mono text-[10px] text-rose-400 uppercase font-bold">Missing Points</span>
                          <ul className="space-y-1 text-stone-300">
                            {essayEvaluation.missingPoints.map((mp, i) => (
                              <li key={i} className="flex items-center gap-1.5 text-rose-300">
                                <span className="text-rose-400">•</span>
                                <span>{mp}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Next Button */}
              <div className="pt-4 border-t border-stone-800 flex justify-end">
                <button
                  onClick={handleNext}
                  disabled={currentIndex === questions.length - 1}
                  className="px-6 py-2.5 bg-stone-950 hover:bg-stone-800 border border-stone-800 rounded-xl font-mono text-xs font-bold text-stone-200 flex items-center gap-2 transition-all"
                >
                  <span>Next Question →</span>
                </button>
              </div>
            </div>

            {/* Right Rimmu Companion Column */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-stone-900 border border-stone-800 rounded-3xl p-6 text-center space-y-4 shadow-xl">
                <RimmuCharacter size="lg" state={rimmuState} customMessage={rimmuMsg} />
                <p className="text-xs text-stone-400 font-mono italic">
                  "{JIJI_PERSONALITY.guidePass.description}"
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-12 text-center bg-stone-900 border border-stone-800 rounded-3xl space-y-4">
            <HelpCircle className="w-12 h-12 text-stone-500 mx-auto" />
            <h3 className="text-xl font-serif font-bold text-white">No questions found</h3>
            <p className="text-xs font-mono text-stone-400">Try adjusting your filters above.</p>
          </div>
        )}
      </main>

      <PDFViewerModal isOpen={pdfModalOpen} onClose={() => setPdfModalOpen(false)} />
    </div>
  );
}

export default function PracticePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-stone-950 text-stone-400 p-8 font-mono text-xs">Loading Jiji's Practice Workspace...</div>}>
      <PracticeContent />
    </Suspense>
  );
}
