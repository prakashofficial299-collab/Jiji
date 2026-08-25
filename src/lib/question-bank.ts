import questionBankData from '../../data/question_bank.json';

export interface Question {
  id: string;
  type: 'MCQ' | 'Short Answer' | 'Long Answer';
  difficulty: 'Easy' | 'Medium' | 'Hard';
  unit: number;
  unit_title: string;
  topic: string;
  question: string;
  options?: string[];
  correct_answer?: string;
  explanation?: string;
  expected_words?: string;
  key_points?: string[];
  structure?: string[];
  source_pages: number[];
}

export interface AnswerEvaluation {
  score: number; // out of 10 for short, 15 for long
  percentage: number;
  wordCount: number;
  accuracyScore: number;
  coverageScore: number;
  scholarsMentioned: string[];
  keyStrengths: string[];
  missingPoints: string[];
  suggestedImprovement: string;
  breakdown: Record<string, number>;
}

export function loadQuestionBank(): Question[] {
  return questionBankData as Question[];
}

export function filterQuestions(options: {
  type?: 'MCQ' | 'Short Answer' | 'Long Answer';
  unit?: number;
  difficulty?: 'Easy' | 'Medium' | 'Hard';
  limit?: number;
}): Question[] {
  const allQs = loadQuestionBank();
  let filtered = allQs.filter(q => {
    if (options.type && q.type !== options.type) return false;
    if (options.unit && options.unit !== 0 && q.unit !== options.unit) return false;
    if (options.difficulty && q.difficulty !== options.difficulty) return false;
    return true;
  });

  if (options.limit && options.limit > 0) {
    filtered = filtered.slice(0, options.limit);
  }
  return filtered;
}

export function evaluateUserAnswer(
  question: Question,
  userAnswer: string
): AnswerEvaluation {
  const words = userAnswer.trim().split(/\s+/).filter(w => w.length > 0);
  const wordCount = words.length;
  const textLower = userAnswer.toLowerCase();

  const isShort = question.type === 'Short Answer';
  const maxScore = isShort ? 10 : 15;

  const recognizedScholars = [
    'Easton', 'David Easton', 'Almond', 'Gabriel Almond', 'Lipset', 'S.M. Lipset',
    'Sartori', 'Giovanni Sartori', 'Marx', 'Karl Marx', 'Weber', 'Max Weber',
    'Gramsci', 'Foucault', 'Parsons', 'Bhargava', 'Rajeev Bhargava', 'Chatterjee',
    'Yadav', 'Yogendra Yadav', 'Brass', 'Paul Brass'
  ];

  const scholarsFound = recognizedScholars.filter(s => textLower.includes(s.toLowerCase()));

  let coverageHits = 0;
  const missingPoints: string[] = [];
  const keyStrengths: string[] = [];

  const requiredPoints = question.key_points || (question.structure ? question.structure : ['Systemic framework', 'Authoritative allocation']);

  requiredPoints.forEach(point => {
    const pointKeywords = point.toLowerCase().split(/\s+/).filter(k => k.length > 3);
    const hit = pointKeywords.some(kw => textLower.includes(kw));
    if (hit) {
      coverageHits++;
      keyStrengths.push(`Good coverage of ${point}`);
    } else {
      missingPoints.push(point);
    }
  });

  const coverageRatio = requiredPoints.length > 0 ? coverageHits / requiredPoints.length : 0.7;

  let lengthRatio = 1.0;
  if (isShort) {
    if (wordCount < 150) lengthRatio = 0.6;
    else if (wordCount > 300) lengthRatio = 0.85;
  } else {
    if (wordCount < 300) lengthRatio = 0.6;
    else if (wordCount > 500) lengthRatio = 0.85;
  }

  const baseScore = (coverageRatio * 0.6 + (scholarsFound.length > 0 ? 0.25 : 0.1) + 0.15) * maxScore * lengthRatio;
  const finalScore = Math.min(maxScore, Math.max(2.5, Math.round(baseScore * 10) / 10));
  const percentage = Math.round((finalScore / maxScore) * 100);

  const breakdown: Record<string, number> = isShort ? {
    Accuracy: Math.round(finalScore * 0.3 * 10) / 10,
    Coverage: Math.round(finalScore * 0.3 * 10) / 10,
    Structure: Math.round(finalScore * 0.1 * 10) / 10,
    Scholars: Math.round(finalScore * 0.2 * 10) / 10,
    Relevance: Math.round(finalScore * 0.1 * 10) / 10,
  } : {
    Introduction: Math.round(finalScore * 0.1 * 10) / 10,
    ConceptualAccuracy: Math.round(finalScore * 0.3 * 10) / 10,
    Coverage: Math.round(finalScore * 0.3 * 10) / 10,
    ScholarsTheory: Math.round(finalScore * 0.15 * 10) / 10,
    Structure: Math.round(finalScore * 0.1 * 10) / 10,
    Conclusion: Math.round(finalScore * 0.05 * 10) / 10,
  };

  let improvement = "Include explicit references to textbook scholars and structure your answer with clear section headings.";
  if (missingPoints.length > 0) {
    improvement = `Be sure to address: ${missingPoints.slice(0, 2).join('; ')}.`;
  }

  return {
    score: finalScore,
    percentage,
    wordCount,
    accuracyScore: Math.round(finalScore * 0.3 * 10) / 10,
    coverageScore: Math.round(finalScore * 0.3 * 10) / 10,
    scholarsMentioned: scholarsFound,
    keyStrengths: keyStrengths.length > 0 ? keyStrengths : ["Attempted structured response"],
    missingPoints: missingPoints.length > 0 ? missingPoints : ["Sub-analysis of regional variations"],
    suggestedImprovement: improvement,
    breakdown
  };
}
