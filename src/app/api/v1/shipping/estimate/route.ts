import { NextRequest, NextResponse } from 'next/server';
import { calculateBulkyShipping } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const result = await calculateBulkyShipping(body.province || 'TP. Hồ Chí Minh', body.items || []);
    return NextResponse.json({ ok: true, ...result });
  } catch (err: any) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}
