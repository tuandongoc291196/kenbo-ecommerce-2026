import { NextRequest, NextResponse } from 'next/server';
import { listZaloLeads, createZaloLead, updateZaloLead, deleteZaloLead } from '@/lib/db';
import { requireAdminApi } from '@/lib/admin-auth';

export async function GET(req: NextRequest) {
  const { errorResponse } = requireAdminApi(req);
  if (errorResponse) return errorResponse;
  try {
    const leads = await listZaloLeads();
    return NextResponse.json({ ok: true, leads });
  } catch (err: any) {
    return NextResponse.json(
      { ok: false, error: err?.message || 'Lỗi máy chủ khi tải phiếu tư vấn' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body.parentName || !body.zaloPhone) {
      return NextResponse.json({ ok: false, error: 'Vui lòng nhập tên và số điện thoại Zalo' }, { status: 400 });
    }
    const lead = await createZaloLead(body);
    return NextResponse.json({ ok: true, leadCode: lead.leadCode, lead });
  } catch (err: any) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const { errorResponse } = requireAdminApi(req);
  if (errorResponse) return errorResponse;
  try {
    const body = await req.json();
    const lead = await updateZaloLead(body.leadCode, body);
    if (!lead) return NextResponse.json({ ok: false, error: 'Không tìm thấy phiếu tư vấn' }, { status: 404 });
    return NextResponse.json({ ok: true, lead });
  } catch (err: any) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const { errorResponse } = requireAdminApi(req);
  if (errorResponse) return errorResponse;
  try {
    const { searchParams } = new URL(req.url);
    const leadCode = searchParams.get('leadCode');
    if (!leadCode) return NextResponse.json({ ok: false, error: 'Thiếu mã phiếu Zalo' }, { status: 400 });
    const deleted = await deleteZaloLead(leadCode);
    return NextResponse.json({ ok: true, deleted });
  } catch (err: any) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}
