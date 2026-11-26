import { NextRequest, NextResponse } from 'next/server';
import { authenticateAdmin } from '@/lib/db';
import {
  ADMIN_COOKIE_NAME,
  getAdminFromRequest,
  signAdminToken
} from '@/lib/admin-auth';

export async function GET(req: NextRequest) {
  const admin = getAdminFromRequest(req);
  if (!admin) {
    return NextResponse.json({ ok: true, authenticated: false });
  }
  return NextResponse.json({
    ok: true,
    authenticated: true,
    user: { id: admin.id, username: admin.username, role: admin.role }
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const action = String(body.action || 'login');

    if (action === 'logout') {
      const res = NextResponse.json({ ok: true });
      res.cookies.delete(ADMIN_COOKIE_NAME);
      return res;
    }

    if (action !== 'login') {
      return NextResponse.json({ ok: false, error: 'Hành động không được phép' }, { status: 403 });
    }

    const username = String(body.username || '').trim();
    const password = String(body.password || '');
    const user = await authenticateAdmin(username, password);
    if (!user) {
      return NextResponse.json(
        { ok: false, error: 'Sai tên đăng nhập hoặc mật khẩu Admin' },
        { status: 401 }
      );
    }

    const token = signAdminToken(user);
    const res = NextResponse.json({ ok: true, user });
    res.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60
    });
    return res;
  } catch (err: any) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}
