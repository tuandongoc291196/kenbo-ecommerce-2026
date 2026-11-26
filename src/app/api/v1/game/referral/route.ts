import { NextRequest, NextResponse } from 'next/server';
import { recordReferral } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const referrerCode = String(body.referrerCode || '').trim();
    const refereeSessionKey = String(body.refereeSessionKey || '').trim();
    if (!referrerCode || !refereeSessionKey) {
      return NextResponse.json({ ok: false, error: 'Thiếu referrerCode hoặc refereeSessionKey' }, { status: 400 });
    }
    const result = await recordReferral(referrerCode, refereeSessionKey);
    return NextResponse.json({ ...result });
  } catch (err: any) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}
