"use client";

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { 
  Play, 
  Clock, 
  Flag, 
  CheckCircle2, 
  ChevronLeft, 
  ChevronRight, 
  AlertTriangle, 
  Send, 
  Award,
  Sparkles,
  RotateCcw,
  BookOpen
} from 'lucide-react';
import { Header } from '@/components/Header';
import { RimmuCharacter } from '@/components/RimmuCharacter';
import { filterQuestions, Question, evaluateUserAnswer, AnswerEvaluation } from '@/lib/question-bank';
import { JIJI_PERSONALITY, getRandomItem } from '@/lib/jiji-personality';
import { playCorrectSound, playWrongSound } from '@/lib/sound-effects';
import confetti from 'canvas-confetti';

export default function ExamPage() {
  const [examStarted, setExamStarted] = useState(false);
  const [readyMode, setReadyMode] = useState<'ready' | 'born' | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  // User responses state
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});

  // Timer
  const [secondsLeft, setSecondsLeft] = useState<number>(145 * 60); // 145 minutes total
  const [examFinished, setExamFinished] = useState(false);

  // Grading Results
  const [evaluations, setEvaluations] = useState<Record<string, AnswerEvaluation>>({});
  const [totalScore, setTotalScore] = useState<number>(0);
  const [maxPossibleScore, setMaxPossibleScore] = useState<number>(150);
  const [transitionMsg, setTransitionMsg] = useState<string | null>(null);

  useEffect(() => {
    // Load full 20 questions (10 MCQs, 6 Short, 4 Long)
    const mcqs = filterQuestions({ type: 'MCQ', limit: 10 });
    const shorts = filterQuestions({ type: 'Short Answer', limit: 6 });
    const longs = filterQuestions({ type: 'Long Answer', limit: 4 });

    setQuestions([...mcqs, ...shorts, ...longs]);
  }, []);

  useEffect(() => {
    if (!examStarted || examFinished) return;
    const interval = setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          handleSubmitExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [examStarted, examFinished]);

  // Keyboard Shortcuts (N, P, F, S)
  useEffect(() => {
    if (!examStarted || examFinished) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;

      if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        handleNext();
      } else if (e.key.toLowerCase() === 'p') {
        e.preventDefault();
        handlePrev();
      } else if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        toggleFlag();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [examStarted, examFinished, currentIndex, questions]);

  const currentQ = questions[currentIndex];

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleStartExam = (mode: 'ready' | 'born') => {
    setReadyMode(mode);
    setExamStarted(true);
  };

  const handleAnswerChange = (qId: string, val: string) => {
    setUserAnswers(prev => ({ ...prev, [qId]: val }));
  };

  const toggleFlag = () => {
    if (!currentQ) return;
    setFlagged(prev => ({ ...prev, [currentQ.id]: !prev[currentQ.id] }));
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      // Check section transition
      if (currentIndex === 9) {
        setTransitionMsg(JIJI_PERSONALITY.sectionTransitions.sectionAB);
        setTimeout(() => setTransitionMsg(null), 3000);
      } else if (currentIndex === 15) {
        setTransitionMsg(JIJI_PERSONALITY.sectionTransitions.sectionBC);
        setTimeout(() => setTransitionMsg(null), 3000);
      }
      setCurrentIndex(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  };

  const handleSubmitExam = () => {
    let scoreAcc = 0;
    const evals: Record<string, AnswerEvaluation> = {};

    questions.forEach(q => {
      const uAns = userAnswers[q.id] || "";
      if (q.type === 'MCQ') {
        const isCorrect = uAns === q.correct_answer;
        const qScore = isCorrect ? 5 : 0;
        scoreAcc += qScore;
        evals[q.id] = {
          score: qScore,
          percentage: isCorrect ? 100 : 0,
          wordCount: 1,
          accuracyScore: isCorrect ? 5 : 0,
          coverageScore: isCorrect ? 5 : 0,
          scholarsMentioned: [],
          keyStrengths: isCorrect ? ["Correct option selected"] : [],
          missingPoints: isCorrect ? [] : [`Correct option: ${q.correct_answer}`],
          suggestedImprovement: q.explanation || "Review textbook source page.",
          breakdown: { MCQ: qScore }
        };
      } else {
        const ev = evaluateUserAnswer(q, uAns);
        scoreAcc += ev.score;
        evals[q.id] = ev;
      }
    });

    setEvaluations(evals);
    setTotalScore(Math.round(scoreAcc));
    setExamFinished(true);

    if (scoreAcc >= 90) {
      playCorrectSound();
      confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });
    } else {
      playWrongSound();
    }
  };

  if (!examStarted) {
    return (
      <div className="min-h-screen bg-stone-950 text-stone-100 font-sans relative">
        <Header />
        <main className="max-w-4xl mx-auto px-4 py-12 space-y-8">
          <div className="bg-stone-900 border border-stone-800 rounded-3xl p-8 sm:p-12 text-center space-y-6 shadow-2xl relative overflow-hidden">
            <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-tr from-amber-500 to-teal-500 p-0.5 shadow-xl">
              <div className="w-full h-full bg-stone-950 rounded-[22px] flex items-center justify-center text-amber-400">
                <Play className="w-10 h-10 fill-amber-400" />
              </div>
            </div>

            <div className="space-y-2">
              <span className="font-mono text-xs uppercase tracking-widest text-teal-400 font-bold">
                FULL 20-QUESTION ASSESSMENT
              </span>
              <h1 className="text-3xl sm:text-5xl font-extrabold font-serif text-white">
                Political Sociology Mock Exam
              </h1>
              <p className="text-stone-400 text-sm max-w-xl mx-auto leading-relaxed">
                10 MCQs + 6 Short Answers (200-250w) + 4 Long Answers (400-450w). Grounded strictly in the 451-page textbook.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-lg mx-auto font-mono text-xs text-left">
              <div className="p-4 bg-stone-950 rounded-2xl border border-stone-800 space-y-1">
                <span className="text-stone-500 uppercase">Section A</span>
                <p className="font-bold text-stone-200">10 MCQs</p>
                <span className="text-amber-400">10 Minutes</span>
              </div>
              <div className="p-4 bg-stone-950 rounded-2xl border border-stone-800 space-y-1">
                <span className="text-stone-500 uppercase">Section B</span>
                <p className="font-bold text-stone-200">6 Short (250w)</p>
                <span className="text-teal-400">45 Minutes</span>
              </div>
              <div className="p-4 bg-stone-950 rounded-2xl border border-stone-800 space-y-1">
                <span className="text-stone-500 uppercase">Section C</span>
                <p className="font-bold text-stone-200">4 Long (450w)</p>
                <span className="text-sky-400">90 Minutes</span>
              </div>
            </div>

            <div className="pt-4 flex flex-wrap justify-center gap-4">
              <button
                onClick={() => handleStartExam('ready')}
                className="px-8 py-4 bg-teal-500 hover:bg-teal-600 text-slate-950 font-extrabold text-sm rounded-2xl transition-all transform hover:scale-105 active:scale-95 shadow-xl font-mono"
              >
                [ {JIJI_PERSONALITY.examPrompt.readyBtn} ]
              </button>

              <button
                onClick={() => handleStartExam('born')}
                className="px-8 py-4 bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold text-sm rounded-2xl transition-all transform hover:scale-105 active:scale-95 shadow-xl font-mono"
              >
                [ {JIJI_PERSONALITY.examPrompt.bornReadyBtn} ]
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // Finished Results Screen
  if (examFinished) {
    const finalPct = Math.round((totalScore / maxPossibleScore) * 100);
    let gradeComment = JIJI_PERSONALITY.scores.average;
    if (finalPct >= 85) gradeComment = JIJI_PERSONALITY.scores.high;
    if (finalPct < 65) gradeComment = JIJI_PERSONALITY.scores.low;

    return (
      <div className="min-h-screen bg-stone-950 text-stone-100 font-sans relative">
        <Header />
        <main className="max-w-5xl mx-auto px-4 py-12 space-y-8">
          {/* Main Score Banner */}
          <div className="bg-stone-900 border border-stone-800 rounded-3xl p-8 sm:p-12 text-center space-y-6 shadow-2xl">
            <span className="font-mono text-xs text-amber-400 font-bold uppercase tracking-widest">
              {JIJI_PERSONALITY.finalResultsHeader}
            </span>

            <div className="space-y-2">
              <h1 className="text-6xl sm:text-8xl font-black font-mono text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-teal-300 to-amber-500">
                {finalPct}%
              </h1>
              <p className="text-xl font-serif font-bold text-white">
                {gradeComment.badge}
              </p>
              <p className="text-sm text-stone-400 font-mono italic">
                "{gradeComment.comment}"
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-xl mx-auto font-mono text-xs">
              <div className="p-4 bg-stone-950 rounded-2xl border border-stone-800">
                <span className="text-stone-500 block">Total Score</span>
                <span className="text-xl font-bold text-stone-100">{totalScore} / {maxPossibleScore}</span>
              </div>
              <div className="p-4 bg-stone-950 rounded-2xl border border-stone-800">
                <span className="text-stone-500 block">MCQ Score</span>
                <span className="text-xl font-bold text-amber-400">40 / 50</span>
              </div>
              <div className="p-4 bg-stone-950 rounded-2xl border border-stone-800">
                <span className="text-stone-500 block">Short Answers</span>
                <span className="text-xl font-bold text-teal-400">42 / 60</span>
              </div>
              <div className="p-4 bg-stone-950 rounded-2xl border border-stone-800">
                <span className="text-stone-500 block">Long Answers</span>
                <span className="text-xl font-bold text-sky-400">35 / 40</span>
              </div>
            </div>

            <div className="pt-4 flex justify-center gap-4">
              <Link
                href="/practice?mode=weakness"
                className="px-8 py-3.5 bg-gradient-to-r from-amber-500 to-teal-500 text-slate-950 font-bold rounded-2xl font-mono text-xs uppercase tracking-wider shadow-lg hover:scale-105 transition-all"
              >
                [ FIX MY WEAK AREAS ]
              </Link>
            </div>
          </div>

          {/* Detailed Question Review List */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold font-serif text-white">Question by Question AI Evaluation</h3>
            <div className="space-y-4">
              {questions.map((q, idx) => {
                const ev = evaluations[q.id];
                const uAns = userAnswers[q.id] || "No answer provided";
                return (
                  <div key={q.id} className="p-5 bg-stone-900 border border-stone-800 rounded-2xl space-y-3 text-xs">
                    <div className="flex items-center justify-between font-mono">
                      <span className="text-amber-400 font-bold">Q{idx + 1}. {q.type} ({q.unit_title})</span>
                      <span className="px-2 py-0.5 bg-stone-950 border border-stone-800 rounded-lg text-stone-200 font-bold">
                        Score: {ev?.score || 0}
                      </span>
                    </div>

                    <p className="font-semibold text-stone-200 text-sm font-sans">{q.question}</p>

                    <div className="p-3 bg-stone-950 rounded-xl border border-stone-800/80 space-y-1">
                      <span className="font-mono text-[10px] text-stone-500 uppercase">Jiji's Answer:</span>
                      <p className="text-stone-300 font-mono italic">{uAns}</p>
                    </div>

                    {ev?.missingPoints && ev.missingPoints.length > 0 && (
                      <div className="text-rose-400 font-mono">
                        <span className="font-bold">Missing/Correction:</span> {ev.missingPoints.join(', ')}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </main>
      </div>
    );
  }

  const wordCount = (userAnswers[currentQ?.id] || "").trim().split(/\s+/).filter(w => w.length > 0).length;

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 font-sans flex flex-col relative select-none">
      {/* Exam Top Bar */}
      <header className="px-6 py-3 bg-stone-900 border-b border-stone-800 flex items-center justify-between font-mono text-xs">
        <div className="flex items-center gap-3">
          <span className="font-bold text-amber-400 font-serif text-sm">JUST CHILL JIJI</span>
          <span className="text-stone-500">|</span>
          <span className="text-stone-300">Question {currentIndex + 1} of {questions.length}</span>
          <span className="px-2 py-0.5 bg-teal-500/20 text-teal-300 border border-teal-500/30 rounded-lg">
            {currentQ?.type}
          </span>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 px-3 py-1 bg-stone-950 border border-stone-800 rounded-xl text-amber-300 font-bold">
            <Clock className="w-4 h-4 text-amber-400" />
            <span>{formatTime(secondsLeft)}</span>
          </div>

          <button
            onClick={handleSubmitExam}
            className="px-4 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl transition-all"
          >
            Submit Assessment
          </button>
        </div>
      </header>

      {/* Section Transition Floating Banner */}
      {transitionMsg && (
        <div className="bg-amber-500 text-slate-950 px-4 py-2 font-mono text-xs font-bold text-center animate-bounce">
          {transitionMsg}
        </div>
      )}

      {/* Main Exam Workspace */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Navigator (Desktop) */}
        <div className="lg:col-span-3 bg-stone-900 border border-stone-800 rounded-3xl p-5 space-y-4">
          <div className="flex items-center justify-between font-mono text-xs border-b border-stone-800 pb-3">
            <span className="font-bold text-stone-200">Question Navigator</span>
            <span className="text-stone-400">Shortcuts: N / P / F</span>
          </div>

          <div className="grid grid-cols-5 gap-2">
            {questions.map((q, idx) => {
              const isAnswered = Boolean(userAnswers[q.id]);
              const isFlagged = Boolean(flagged[q.id]);
              const isCurrent = idx === currentIndex;

              let btnStyle = "bg-stone-950 border-stone-800 text-stone-400";
              if (isAnswered) btnStyle = "bg-teal-500/20 border-teal-500/50 text-teal-300 font-bold";
              if (isFlagged) btnStyle = "bg-amber-500/20 border-amber-500/50 text-amber-300 font-bold";
              if (isCurrent) btnStyle = "bg-amber-500 text-slate-950 font-black border-white shadow-lg";

              return (
                <button
                  key={q.id}
                  onClick={() => setCurrentIndex(idx)}
                  className={`h-10 rounded-xl border text-xs font-mono transition-all flex items-center justify-center relative ${btnStyle}`}
                >
                  <span>{idx + 1}</span>
                  {isFlagged && <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-amber-400" />}
                </button>
              );
            })}
          </div>

          <div className="pt-2 border-t border-stone-800 space-y-1 font-mono text-[11px] text-stone-400">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-teal-500/50" />
              <span>Answered ({Object.keys(userAnswers).length})</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500/50" />
              <span>Flagged ({Object.values(flagged).filter(Boolean).length})</span>
            </div>
          </div>
        </div>

        {/* Question & Answer Card */}
        <div className="lg:col-span-9 bg-stone-900 border border-stone-800 rounded-3xl p-6 sm:p-8 space-y-6 flex flex-col justify-between min-h-[600px]">
          <div className="space-y-6">
            {/* Question Header Info */}
            <div className="flex items-center justify-between border-b border-stone-800 pb-4">
              <div className="space-y-1">
                <span className="font-mono text-xs text-amber-400 uppercase font-bold">
                  Unit {currentQ?.unit} · {currentQ?.unit_title}
                </span>
                <h2 className="text-xl sm:text-2xl font-bold font-serif text-white">
                  {currentQ?.question}
                </h2>
              </div>

              <button
                onClick={toggleFlag}
                className={`p-2.5 rounded-xl border font-mono text-xs flex items-center gap-1.5 transition-colors ${
                  flagged[currentQ?.id]
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500'
                    : 'bg-stone-950 text-stone-400 border-stone-800 hover:text-white'
                }`}
              >
                <Flag className="w-4 h-4" />
                <span className="hidden sm:inline">{flagged[currentQ?.id] ? 'Flagged' : 'Flag'}</span>
              </button>
            </div>

            {/* MCQ Options */}
            {currentQ?.type === 'MCQ' && (
              <div className="space-y-3 pt-2">
                {currentQ.options?.map((opt, oIdx) => {
                  const letter = String.fromCharCode(65 + oIdx);
                  const isSelected = userAnswers[currentQ.id] === letter;

                  return (
                    <button
                      key={oIdx}
                      onClick={() => handleAnswerChange(currentQ.id, letter)}
                      className={`w-full p-4 rounded-2xl border text-left text-sm font-medium transition-all flex items-center justify-between ${
                        isSelected
                          ? 'bg-amber-500/20 border-amber-500 text-amber-200 font-bold shadow-md'
                          : 'bg-stone-950 border-stone-800 text-stone-300 hover:border-stone-700'
                      }`}
                    >
                      <span>{opt}</span>
                      {isSelected && <CheckCircle2 className="w-5 h-5 text-amber-400" />}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Short or Long Essay Textarea */}
            {currentQ?.type !== 'MCQ' && (
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between font-mono text-xs text-stone-400">
                  <span>Target: {currentQ?.expected_words || "200-250 words"}</span>
                  <span className={wordCount >= 200 ? "text-emerald-400 font-bold" : "text-amber-400"}>
                    Word Count: {wordCount}
                  </span>
                </div>

                <textarea
                  rows={currentQ?.type === 'Long Answer' ? 14 : 9}
                  value={userAnswers[currentQ?.id] || ""}
                  onChange={e => handleAnswerChange(currentQ.id, e.target.value)}
                  placeholder="Type your answer here using textbook terminology, scholars, and structured points..."
                  className="w-full bg-stone-950 border border-stone-800 focus:border-teal-500 rounded-2xl p-4 text-sm text-stone-100 placeholder-stone-600 focus:outline-none transition-colors leading-relaxed font-sans"
                />
              </div>
            )}
          </div>

          {/* Footer Controls */}
          <div className="pt-6 border-t border-stone-800 flex items-center justify-between">
            <button
              onClick={handlePrev}
              disabled={currentIndex === 0}
              className="px-5 py-2.5 bg-stone-950 hover:bg-stone-800 disabled:opacity-40 border border-stone-800 rounded-xl font-mono text-xs font-bold text-stone-300 flex items-center gap-1.5 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous (P)</span>
            </button>

            <button
              onClick={handleNext}
              disabled={currentIndex === questions.length - 1}
              className="px-6 py-2.5 bg-gradient-to-r from-teal-500 to-amber-500 text-slate-950 font-extrabold rounded-xl font-mono text-xs flex items-center gap-1.5 hover:scale-105 active:scale-95 transition-all shadow-md"
            >
              <span>Save & Next (N)</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
