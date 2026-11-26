import { NextRequest, NextResponse } from 'next/server';
import { listReviews, upsertReview, deleteReview } from '@/lib/db';
import { requireAdminApi } from '@/lib/admin-auth';

export async function GET() {
  try {
    const reviews = await listReviews();
    return NextResponse.json({ ok: true, reviews });
  } catch (err: any) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const { errorResponse } = requireAdminApi(req);
  if (errorResponse) return errorResponse;
  try {
    const body = await req.json();
    if (!body.reviewerName || !body.comment) {
      return NextResponse.json({ ok: false, error: 'Tên người đánh giá và nội dung là bắt buộc' }, { status: 400 });
    }
    const review = await upsertReview(body);
    return NextResponse.json({ ok: true, review });
  } catch (err: any) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const { errorResponse } = requireAdminApi(req);
  if (errorResponse) return errorResponse;
  try {
    const { searchParams } = new URL(req.url);
    const id = Number(searchParams.get('id'));
    if (!id) return NextResponse.json({ ok: false, error: 'Thiếu ID đánh giá' }, { status: 400 });
    const deleted = await deleteReview(id);
    return NextResponse.json({ ok: true, deleted });
  } catch (err: any) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}
