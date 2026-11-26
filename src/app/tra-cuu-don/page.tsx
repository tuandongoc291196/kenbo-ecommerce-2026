'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { fmtVnd } from '@/context/StoreContext';

function OrderLookupContent() {
  const searchParams = useSearchParams();
  const [queryInput, setQueryInput] = useState(searchParams.get('code') || searchParams.get('phone') || '');
  const [loading, setLoading] = useState(false);
  const [orders, setOrders] = useState<any[]>([]);
  const [member, setMember] = useState<any>(null);
  const [searched, setSearched] = useState(false);

  async function runLookup(val: string) {
    const clean = val.trim();
    if (!clean) return;
    setLoading(true);
    setSearched(true);
    try {
      const isOrderCode = clean.toUpperCase().startsWith('KB');
      if (isOrderCode) {
        const res = await fetch(`/api/v1/orders?code=${encodeURIComponent(clean)}`).then((r) => r.json());
        setOrders(res.ok ? res.orders || [] : []);
        setMember(null);
      } else {
        const res = await fetch(`/api/v1/members?phone=${encodeURIComponent(clean)}`).then((r) => r.json());
        setOrders(res.ok ? res.orders || [] : []);
        setMember(res.ok ? res.member || null : null);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const c = searchParams.get('code') || searchParams.get('phone');
    if (c) {
      setQueryInput(c);
      runLookup(c);
    }
  }, [searchParams]);

  return (
    <main className="wrap" style={{ paddingBottom: 48 }}>
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link href="/">Trang chủ</Link>
        <span>/</span>
        <span>📦 Tra cứu Đơn hàng &amp; Hồ sơ Member</span>
      </nav>

      <div className="sec" style={{ marginTop: 10 }}>
        <div>
          <h1 style={{ fontSize: '1.85rem' }}>📦 Tra cứu Đơn hàng &amp; Bảo hành Member</h1>
          <p>
            Nhập <strong>Số điện thoại (Mã Member)</strong> hoặc <strong>Mã đơn hàng (VD: KB...)</strong> để theo dõi tiến độ giao hàng và lịch sử mua sắm từ MySQL.
          </p>
        </div>
      </div>

      <section className="cell" style={{ marginTop: 14, padding: 22 }}>
        <form
          style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}
          onSubmit={(e) => {
            e.preventDefault();
            runLookup(queryInput);
          }}
        >
          <input
            value={queryInput}
            onChange={(e) => setQueryInput(e.target.value)}
            placeholder="Nhập SĐT (09xx...) hoặc Mã đơn (KB...)"
            style={{
              flex: '1 1 260px',
              border: '1.5px solid var(--line)',
              borderRadius: 14,
              padding: '10px 14px',
              fontSize: '1rem',
              fontWeight: 700
            }}
          />
          <button type="submit" className="btn btn-wood" disabled={loading}>
            {loading ? 'Đang tra cứu...' : '🔍 Tra cứu ngay'}
          </button>
        </form>

        {member && (
          <div className="btakeaway" style={{ marginTop: 16 }}>
            <h4>👤 Hồ sơ Thành viên Kenbo (Member ID: {member.id})</h4>
            <ul>
              <li>Họ tên: <strong>{member.fullName || 'Chưa cập nhật'}</strong></li>
              <li>Tổng đơn đã đặt: <strong>{member.totalOrders} đơn</strong> · Tổng chi tiêu: <strong>{fmtVnd(member.totalSpent)}</strong></li>
              <li>Địa chỉ mặc định: <strong>{member.address || '—'}{member.province ? `, ${member.province}` : ''}</strong></li>
            </ul>
          </div>
        )}

        {searched && !loading && orders.length === 0 && (
          <p style={{ color: 'var(--ink2)', fontWeight: 700, marginTop: 18 }}>
            Chưa tìm thấy đơn hàng nào khớp với “{queryInput}”. Ba mẹ kiểm tra lại SĐT hoặc Mã đơn nhé!
          </p>
        )}

        {orders.length > 0 && (
          <div style={{ display: 'grid', gap: 12, marginTop: 18 }}>
            {orders.map((o) => (
              <div
                key={o.orderCode}
                style={{
                  border: '1.5px solid var(--line)',
                  borderRadius: 16,
                  padding: 16,
                  background: 'var(--surface2)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                  <div>
                    <strong style={{ fontSize: '1.1rem', color: 'var(--wood-d)' }}>#{o.orderCode}</strong> ·{' '}
                    <span>{o.customerName || o.memberId}</span>
                    <div style={{ fontSize: '.86rem', color: 'var(--ink2)' }}>
                      📍 {o.shippingAddress || 'Xác nhận qua SĐT'}{o.province ? `, ${o.province}` : ''} · {o.paymentMethod}
                    </div>
                  </div>
                  <span className="badge" style={{ position: 'static', background: '#F2F7E3', color: '#44542A' }}>
                    Trạng thái: {o.orderStatus}
                  </span>
                </div>
                <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px dashed var(--line)', fontSize: '.9rem' }}>
                  {(o.items || []).map((it: any, idx: number) => (
                    <div key={idx}>
                      • {it.productName} × {it.quantity} — <strong>{fmtVnd(it.lineTotal)}</strong>
                    </div>
                  ))}
                  {o.voucherCode && (
                    <div style={{ color: 'var(--sage-d)', fontWeight: 800, marginTop: 4 }}>
                      🎟️ Áp dụng Voucher {o.voucherCode}: −{fmtVnd(o.discountAmount || 0)}
                    </div>
                  )}
                  <div style={{ marginTop: 6, fontWeight: 900, color: 'var(--clay)' }}>
                    Tổng thanh toán: {fmtVnd(o.totalAmount)} (gồm phí ship: {fmtVnd(o.shippingFee)})
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default function OrderLookupPage() {
  return (
    <Suspense fallback={<div className="wrap" style={{ padding: '40px 20px' }}>Đang tải trang tra cứu đơn...</div>}>
      <OrderLookupContent />
    </Suspense>
  );
}
