import { NextRequest, NextResponse } from 'next/server';
import { evaluateUserAnswer, Question } from '@/lib/question-bank';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { question, userAnswer } = body;

    if (!question || !userAnswer) {
      return NextResponse.json({ error: 'Question object and userAnswer text are required' }, { status: 400 });
    }

    const evaluation = evaluateUserAnswer(question as Question, userAnswer);
    return NextResponse.json(evaluation);
  } catch (error) {
    console.error('Evaluate API Error:', error);
    return NextResponse.json({ error: 'Failed to evaluate answer' }, { status: 500 });
  }
}
