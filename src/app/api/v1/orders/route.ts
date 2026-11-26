import { NextRequest, NextResponse } from 'next/server';
import {
  listOrders,
  createOrder,
  updateOrderStatus,
  updateOrderDetails,
  deleteOrder,
  cleanPhone
} from '@/lib/db';
import { requireAdminApi } from '@/lib/admin-auth';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const code = searchParams.get('code') || undefined;
    const phone = searchParams.get('phone') || undefined;
    if (!code && !phone) {
      const { errorResponse } = requireAdminApi(req);
      if (errorResponse) return errorResponse;
    }
    const orders = await listOrders({ code, phone });
    return NextResponse.json({ ok: true, orders });
  } catch (err: any) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const phone = cleanPhone(body.customerPhone);
    if (!phone || !body.items?.length) {
      return NextResponse.json(
        { ok: false, error: 'Số điện thoại (ID Member) và sản phẩm trong giỏ là bắt buộc' },
        { status: 400 }
      );
    }
    const order = await createOrder({ ...body, customerPhone: phone });
    return NextResponse.json({ ok: true, orderCode: order.orderCode, order });
  } catch (err: any) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const { errorResponse } = requireAdminApi(req);
  if (errorResponse) return errorResponse;
  try {
    const body = await req.json();
    if (!body.orderCode) {
      return NextResponse.json({ ok: false, error: 'Thiếu mã đơn hàng' }, { status: 400 });
    }
    const order =
      body.customerName !== undefined || body.shippingAddress !== undefined || body.shippingFee !== undefined
        ? await updateOrderDetails(body.orderCode, body)
        : await updateOrderStatus(body.orderCode, body.orderStatus, body.paymentStatus);
    if (!order) return NextResponse.json({ ok: false, error: 'Không tìm thấy đơn hàng' }, { status: 404 });
    return NextResponse.json({ ok: true, order });
  } catch (err: any) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const { errorResponse } = requireAdminApi(req);
  if (errorResponse) return errorResponse;
  try {
    const { searchParams } = new URL(req.url);
    const orderCode = searchParams.get('orderCode');
    if (!orderCode) return NextResponse.json({ ok: false, error: 'Thiếu mã đơn hàng' }, { status: 400 });
    const deleted = await deleteOrder(orderCode);
    return NextResponse.json({ ok: true, deleted });
  } catch (err: any) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}
