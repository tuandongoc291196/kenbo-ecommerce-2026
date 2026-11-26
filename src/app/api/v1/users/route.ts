import { NextRequest, NextResponse } from 'next/server';
import { listUsers, upsertUser, deleteUser } from '@/lib/db';
import { requireAdminApi } from '@/lib/admin-auth';

export async function GET(req: NextRequest) {
  const { errorResponse } = requireAdminApi(req);
  if (errorResponse) return errorResponse;
  try {
    const users = await listUsers();
    return NextResponse.json({ ok: true, users });
  } catch (err: any) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const { errorResponse } = requireAdminApi(req);
  if (errorResponse) return errorResponse;
  try {
    const body = await req.json();
    if (!body.username) {
      return NextResponse.json({ ok: false, error: 'Thiếu tên đăng nhập (username)' }, { status: 400 });
    }
    if (!body.id && String(body.role || 'MEMBER').toUpperCase() === 'ADMIN') {
      return NextResponse.json({ ok: false, error: 'Không cho phép tạo thêm tài khoản ADMIN mới' }, { status: 403 });
    }
    const user = await upsertUser(body);
    return NextResponse.json({ ok: true, user });
  } catch (err: any) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const { admin, errorResponse } = requireAdminApi(req);
  if (errorResponse) return errorResponse;
  try {
    const { searchParams } = new URL(req.url);
    const id = Number(searchParams.get('id'));
    if (!id) return NextResponse.json({ ok: false, error: 'Thiếu ID User' }, { status: 400 });
    if (admin && admin.id === id) {
      return NextResponse.json({ ok: false, error: 'Không thể tự xóa tài khoản Admin đang đăng nhập' }, { status: 400 });
    }
    const deleted = await deleteUser(id);
    return NextResponse.json({ ok: true, deleted });
  } catch (err: any) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 400 });
  }
}
