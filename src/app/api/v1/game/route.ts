import { NextRequest, NextResponse } from 'next/server';
import {
  getGameProgress,
  saveGameProgress,
  listVouchers,
  listVouchersAll,
  upsertVoucher,
  deleteVoucher,
  listVoucherClaims,
  listGameProgressAll,
  deleteGameProgress,
  listReferralLogs
} from '@/lib/db';
import { requireAdminApi } from '@/lib/admin-auth';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    if (searchParams.get('all') === '1') {
      const { errorResponse } = requireAdminApi(req);
      if (errorResponse) return errorResponse;

      const [sessions, vouchers, referrals] = await Promise.all([
        listGameProgressAll(),
        listVouchersAll(),
        listReferralLogs()
      ]);
      return NextResponse.json({ ok: true, sessions, vouchers, referrals });
    }

    const sessionKey = searchParams.get('sessionKey') || 'default-family';
    const continueCode = searchParams.get('continueCode') || undefined;
    const parentPhone = searchParams.get('parentPhone') || undefined;

    const progress = await getGameProgress({ sessionKey, continueCode, parentPhone });
    const [vouchers, claims] = await Promise.all([
      listVouchers(),
      listVoucherClaims(progress.sessionKey)
    ]);

    return NextResponse.json({ ok: true, progress, vouchers, claims });
  } catch (err: any) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (body.action === 'upsert_voucher') {
      const { errorResponse } = requireAdminApi(req);
      if (errorResponse) return errorResponse;
      const voucher = await upsertVoucher(body);
      return NextResponse.json({ ok: true, voucher });
    }

    const sessionKey = body.sessionKey || 'default-family';
    const result = await saveGameProgress(sessionKey, body);
    const vouchers = await listVouchers();
    return NextResponse.json({ ok: true, ...result, vouchers });
  } catch (err: any) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const { errorResponse } = requireAdminApi(req);
  if (errorResponse) return errorResponse;
  try {
    const { searchParams } = new URL(req.url);
    const voucherCode = searchParams.get('voucherCode');
    if (voucherCode) {
      const deleted = await deleteVoucher(voucherCode);
      return NextResponse.json({ ok: true, deleted });
    }
    const sessionKey = searchParams.get('sessionKey');
    if (!sessionKey) {
      return NextResponse.json({ ok: false, error: 'Thiếu sessionKey hoặc voucherCode' }, { status: 400 });
    }
    const deleted = await deleteGameProgress(sessionKey);
    return NextResponse.json({ ok: true, deleted });
  } catch (err: any) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}
