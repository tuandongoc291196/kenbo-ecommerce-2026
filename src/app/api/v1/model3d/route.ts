import { NextRequest, NextResponse } from 'next/server';

const BASE_3D_URL = 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/';
const SAFE_FILE_RE = /^[a-zA-Z0-9._-]+\.(glb|usdz)$/;

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const fileParam = searchParams.get('file') || '';
  const urlParam = searchParams.get('url') || '';

  let fileName = '';
  let targetUrl = '';

  if (fileParam) {
    const clean = fileParam.split('?')[0].trim();
    if (!SAFE_FILE_RE.test(clean)) {
      return NextResponse.json({ ok: false, error: 'Tên file 3D không hợp lệ' }, { status: 400 });
    }
    fileName = clean;
    const version = fileParam.includes('?v=') ? `?${fileParam.split('?')[1]}` : '?v=1795661112';
    targetUrl = `${BASE_3D_URL}${clean}${version}`;
  } else if (urlParam) {
    if (!urlParam.startsWith(BASE_3D_URL)) {
      return NextResponse.json({ ok: false, error: 'URL 3D ngoài danh sách cho phép' }, { status: 400 });
    }
    const clean = urlParam.slice(BASE_3D_URL.length).split('?')[0].trim();
    if (!SAFE_FILE_RE.test(clean)) {
      return NextResponse.json({ ok: false, error: 'Tên file 3D không hợp lệ' }, { status: 400 });
    }
    fileName = clean;
    targetUrl = urlParam;
  } else {
    return NextResponse.json({ ok: false, error: 'Thiếu tham số file hoặc url' }, { status: 400 });
  }

  try {
    const upstream = await fetch(targetUrl, {
      headers: {
        'User-Agent': 'KenboFullstack3DProxy/1.0'
      },
      next: { revalidate: 86400 }
    });

    if (!upstream.ok) {
      return NextResponse.json(
        { ok: false, error: `Không tải được mô hình 3D (${upstream.status})` },
        { status: upstream.status }
      );
    }

    const buf = await upstream.arrayBuffer();
    const isUsdz = fileName.endsWith('.usdz');

    return new NextResponse(buf, {
      status: 200,
      headers: {
        'Content-Type': isUsdz ? 'model/vnd.usdz+zip' : 'model/gltf-binary',
        'Content-Disposition': `inline; filename="${fileName}"`,
        'Cache-Control': 'public, max-age=31536000, immutable',
        'Access-Control-Allow-Origin': '*'
      }
    });
  } catch (err: any) {
    return NextResponse.json({ ok: false, error: err?.message || 'Lỗi proxy file 3D' }, { status: 502 });
  }
}
