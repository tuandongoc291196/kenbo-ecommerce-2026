import { NextRequest, NextResponse } from 'next/server';
import { listMembers, getMemberByPhone, upsertMember, deleteMember, listOrders } from '@/lib/db';
import { requireAdminApi } from '@/lib/admin-auth';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const phone = searchParams.get('phone');
    if (phone) {
      const member = await getMemberByPhone(phone);
      const orders = member ? await listOrders({ phone: member.id }) : [];
      return NextResponse.json({ ok: true, member, orders });
    }
    const { errorResponse } = requireAdminApi(req);
    if (errorResponse) return errorResponse;

    const members = await listMembers();
    return NextResponse.json({ ok: true, members });
  } catch (err: any) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const { errorResponse } = requireAdminApi(req);
  if (errorResponse) return errorResponse;
  try {
    const body = await req.json();
    const id = body.id || body.phone || body.customerPhone;
    if (!id) {
      return NextResponse.json({ ok: false, error: 'Thiếu số điện thoại (ID Member)' }, { status: 400 });
    }
    const member = await upsertMember({ ...body, id });
    return NextResponse.json({ ok: true, member });
  } catch (err: any) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const { errorResponse } = requireAdminApi(req);
  if (errorResponse) return errorResponse;
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ ok: false, error: 'Thiếu ID Member' }, { status: 400 });
    const deleted = await deleteMember(id);
    return NextResponse.json({ ok: true, deleted });
  } catch (err: any) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 400 });
  }
}
