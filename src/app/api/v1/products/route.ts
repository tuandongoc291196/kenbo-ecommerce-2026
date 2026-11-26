import { NextRequest, NextResponse } from 'next/server';
import {
  listProducts,
  upsertProduct,
  deleteProduct,
  upsertCategory,
  deleteCategory,
  listReviews,
  getStorageEngineInfo
} from '@/lib/db';
import { requireAdminApi } from '@/lib/admin-auth';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const includeInactive = searchParams.get('all') === '1';
    if (includeInactive) {
      const { errorResponse } = requireAdminApi(req);
      if (errorResponse) return errorResponse;
    }

    const cat = searchParams.get('cat') || undefined;
    const q = searchParams.get('q') || undefined;
    const age = searchParams.get('age') || undefined;
    const maxArea = searchParams.get('maxArea') ? Number(searchParams.get('maxArea')) : undefined;
    const budget = searchParams.get('budget') ? Number(searchParams.get('budget')) : undefined;
    const sort = searchParams.get('sort') || undefined;

    const [{ products, categories }, reviews, storage] = await Promise.all([
      listProducts({ cat, q, age, maxArea, budget, sort, includeInactive }),
      listReviews(),
      getStorageEngineInfo()
    ]);

    return NextResponse.json({
      ok: true,
      storage,
      categories,
      products,
      reviews
    });
  } catch (err: any) {
    return NextResponse.json(
      { ok: false, error: err?.message || 'Lỗi máy chủ khi tải sản phẩm' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const { errorResponse } = requireAdminApi(req);
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    if (body.action === 'upsert_category') {
      const category = await upsertCategory(body);
      return NextResponse.json({ ok: true, category });
    }
    if (!body.id || !body.name) {
      return NextResponse.json({ ok: false, error: 'Thiếu mã sản phẩm (id) hoặc tên sản phẩm' }, { status: 400 });
    }
    const product = await upsertProduct(body);
    return NextResponse.json({ ok: true, product });
  } catch (err: any) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const { errorResponse } = requireAdminApi(req);
  if (errorResponse) return errorResponse;

  try {
    const { searchParams } = new URL(req.url);
    const catId = searchParams.get('categoryId');
    if (catId) {
      const deleted = await deleteCategory(catId);
      return NextResponse.json({ ok: true, deleted });
    }
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ ok: false, error: 'Thiếu mã sản phẩm (id)' }, { status: 400 });
    const deleted = await deleteProduct(id);
    return NextResponse.json({ ok: true, deleted });
  } catch (err: any) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 400 });
  }
}
