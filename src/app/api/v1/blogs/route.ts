import { NextRequest, NextResponse } from 'next/server';
import { listBlogPosts, upsertBlogPost, deleteBlogPost } from '@/lib/db';
import { requireAdminApi } from '@/lib/admin-auth';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const cat = searchParams.get('cat') || undefined;
    const posts = await listBlogPosts(cat);
    return NextResponse.json({ ok: true, posts });
  } catch (err: any) {
    return NextResponse.json(
      { ok: false, error: err?.message || 'Lỗi máy chủ khi tải bài viết' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const { errorResponse } = requireAdminApi(req);
  if (errorResponse) return errorResponse;
  try {
    const body = await req.json();
    if (!body.id || !body.title) {
      return NextResponse.json({ ok: false, error: 'Thiếu slug id hoặc tiêu đề bài viết' }, { status: 400 });
    }
    const post = await upsertBlogPost(body);
    return NextResponse.json({ ok: true, post });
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
    if (!id) return NextResponse.json({ ok: false, error: 'Thiếu slug id bài viết' }, { status: 400 });
    const deleted = await deleteBlogPost(id);
    return NextResponse.json({ ok: true, deleted });
  } catch (err: any) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}
