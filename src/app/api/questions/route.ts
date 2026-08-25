import { NextRequest, NextResponse } from 'next/server';
import { filterQuestions, loadQuestionBank } from '@/lib/question-bank';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get('type') as any;
  const unit = searchParams.get('unit') ? parseInt(searchParams.get('unit')!, 10) : undefined;
  const difficulty = searchParams.get('difficulty') as any;
  const limit = searchParams.get('limit') ? parseInt(searchParams.get('limit')!, 10) : undefined;

  const questions = filterQuestions({ type, unit, difficulty, limit });
  return NextResponse.json({ questions, count: questions.length });
}
