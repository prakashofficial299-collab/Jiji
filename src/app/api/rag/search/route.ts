import { NextRequest, NextResponse } from 'next/server';
import { searchTextbook } from '@/lib/rag';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get('q') || '';
  const limit = parseInt(searchParams.get('limit') || '5', 10);

  if (!q.trim()) {
    return NextResponse.json({ error: 'Query parameter q is required' }, { status: 400 });
  }

  const results = searchTextbook(q, limit);
  return NextResponse.json(results);
}
