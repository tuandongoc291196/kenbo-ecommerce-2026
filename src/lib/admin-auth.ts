import crypto from 'crypto';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { UserRecord } from './db';

export const ADMIN_COOKIE_NAME = 'kenbo_admin_token';

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function getSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    process.env.MYSQL_PASSWORD ||
    'kenbo_2026_admin_hmac_secret_key'
  );
}

export interface AdminSessionPayload {
  id: number;
  username: string;
  role: 'ADMIN';
  exp: number;
}

export function signAdminToken(user: UserRecord): string {
  const payload: AdminSessionPayload = {
    id: user.id,
    username: user.username,
    role: 'ADMIN',
    exp: Date.now() + SESSION_TTL_MS
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', getSecret()).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyAdminToken(token: string | undefined | null): AdminSessionPayload | null {
  if (!token || !token.includes('.')) return null;
  const [encoded, sig] = token.split('.');
  if (!encoded || !sig) return null;
  const expectedSig = crypto.createHmac('sha256', getSecret()).update(encoded).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as AdminSessionPayload;
    if (!parsed || parsed.role !== 'ADMIN' || !parsed.exp || parsed.exp < Date.now()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function getAdminFromCookies(): Promise<AdminSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminToken(token);
}

export function getAdminFromRequest(req: NextRequest): AdminSessionPayload | null {
  const token = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminToken(token);
}

export function requireAdminApi(req: NextRequest): { admin: AdminSessionPayload | null; errorResponse?: NextResponse } {
  const admin = getAdminFromRequest(req);
  if (!admin) {
    return {
      admin: null,
      errorResponse: NextResponse.json(
        { ok: false, error: 'Chưa đăng nhập tài khoản Quản trị viên (ADMIN)' },
        { status: 401 }
      )
    };
  }
  return { admin };
}
