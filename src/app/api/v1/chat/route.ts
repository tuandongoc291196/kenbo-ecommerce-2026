import { NextRequest, NextResponse } from 'next/server';
import { processGauCaCaoChat } from '@/lib/chatbot-engine';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const message = String(body.message || '').trim();
    if (!message) {
      return NextResponse.json({ ok: false, error: 'Tin nhắn trống' }, { status: 400 });
    }
    const result = await processGauCaCaoChat(message, body.context);
    return NextResponse.json({ ok: true, ...result });
  } catch (err: any) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}
