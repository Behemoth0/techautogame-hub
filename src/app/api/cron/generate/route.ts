import { NextRequest, NextResponse } from 'next/server';

// Publication is centralized in the source-verified GitHub Actions pipeline.
// The old in-memory generator bypassed the date/language checks and is disabled.
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return NextResponse.json({ error: 'Legacy generator disabled. Use the fresh bilingual news workflow.' }, { status: 410 });
}
