import { NextRequest, NextResponse } from 'next/server';
import { validateVoucher } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const code = String(body.code || '').trim();
    const subtotalAmount = Number(body.subtotalAmount || 0);
    const shippingFee = Number(body.shippingFee || 0);
    const result = await validateVoucher(code, subtotalAmount, shippingFee);
    return NextResponse.json({ ok: true, ...result });
  } catch (err: any) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}
