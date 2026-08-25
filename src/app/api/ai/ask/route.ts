import { NextRequest, NextResponse } from 'next/server';
import { generateGroundedAnswer } from '@/lib/ai-provider';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { prompt, mode } = body;

    if (!prompt || typeof prompt !== 'string') {
      return NextResponse.json({ error: 'Prompt string is required' }, { status: 400 });
    }

    const aiResponse = await generateGroundedAnswer(prompt, mode || 'general');
    return NextResponse.json(aiResponse);
  } catch (error) {
    console.error('AI Ask Route Error:', error);
    return NextResponse.json({ error: 'Failed to generate answer' }, { status: 500 });
  }
}
