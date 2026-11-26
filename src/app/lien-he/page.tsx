'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useStore } from '@/context/StoreContext';

const SHOWROOMS = [
  {
    id: 'bd',
    label: 'Bình Dương (Xưởng & Showroom)',
    address: 'Bình Chuẩn 44, P. Bình Chuẩn, TP. Thuận An, Bình Dương',
    mapUrl: 'https://maps.google.com/maps?q=Bình%20Chuẩn%2044,%20Thuận%20An,%20Bình%20Dương&t=&z=15&ie=UTF8&iwloc=&output=embed'
  },
  {
    id: 'hcm',
    label: 'TP. Hồ Chí Minh',
    address: '256/39/17M tổ 12, ấp 12, Xã Đông Thạnh, Huyện Hóc Môn, TP. Hồ Chí Minh',
    mapUrl: 'https://maps.google.com/maps?q=Đông%20Thạnh,%20Hóc%20Môn,%20Hồ%20Chí%20Minh&t=&z=14&ie=UTF8&iwloc=&output=embed'
  },
  {
    id: 'hn',
    label: 'Hà Nội',
    address: '18 Chính Kinh, P. Nhân Chính, Q. Thanh Xuân, Hà Nội',
    mapUrl: 'https://maps.google.com/maps?q=18%20Chính%20Kinh,%20Thanh%20Xuân,%20Hà%20Nội&t=&z=16&ie=UTF8&iwloc=&output=embed'
  }
];

export default function ContactKenboPage() {
  const { toast } = useStore();

  const [parentName, setParentName] = useState('');
  const [zaloPhone, setZaloPhone] = useState('');
  const [childAge, setChildAge] = useState('2 tuổi');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [createdLead, setCreatedLead] = useState<{ leadCode: string; parentName: string; zaloPhone: string } | null>(null);
  const [activeMap, setActiveMap] = useState(SHOWROOMS[0]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const cleanPhone = zaloPhone.replace(/[\s.-]/g, '').trim();
    if (!/^(0|\+84)\d{8,10}$/.test(cleanPhone)) {
      setError('Vui lòng nhập đúng định dạng Số điện thoại Việt Nam (VD: 0909123456 hoặc 0708659659).');
      return;
    }
    if (!childAge) {
      setError('Vui lòng chọn độ tuổi của bé.');
      return;
    }

    const finalName = parentName.trim() || 'Phụ huynh Kenbo';
    setSubmitting(true);
    try {
      const res = await fetch('/api/v1/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          parentName: finalName,
          zaloPhone: cleanPhone,
          inquiryType: `Tư vấn trang Liên hệ (Bé ${childAge})`,
          chatContext: `Độ tuổi bé: ${childAge} | Lời nhắn: ${message.trim() || 'Không có lời nhắn thêm'}`
        })
      }).then((r) => r.json());

      if (res.ok && res.leadCode) {
        setCreatedLead({
          leadCode: res.leadCode,
          parentName: finalName,
          zaloPhone: cleanPhone
        });
        setParentName('');
        setZaloPhone('');
        setMessage('');
        toast(`✓ Đã gửi yêu cầu tư vấn (${res.leadCode})!`);
      } else {
        setError(res.error || 'Không thể gửi yêu cầu tư vấn. Vui lòng thử lại.');
      }
    } catch {
      setError('Lỗi kết nối máy chủ. Ba mẹ có thể gọi trực tiếp Hotline 0708.659.659.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="wrap" style={{ paddingBottom: 48 }}>
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link href="/">Trang chủ</Link>
        <span>/</span>
        <span>Liên hệ</span>
      </nav>

      {/* SECTION 1: HERO LIÊN HỆ */}
      <section
        className="cell"
        style={{
          marginTop: 10,
          padding: 26,
          background: 'linear-gradient(135deg, #FFFDF7, #FFE9B8 65%, #EAF2D8)'
        }}
      >
        <span
          className="badge"
          style={{ position: 'static', background: 'var(--sage-d)', color: '#fff' }}
        >
          TƯ VẤN &amp; HỖ TRỢ 24/7
        </span>
        <h1 style={{ fontSize: 'clamp(1.65rem, 3vw, 2.3rem)', marginTop: 10 }}>
          KẾT NỐI CÙNG KENBO — LIÊN HỆ &amp; TƯ VẤN TRỰC TIẾP
        </h1>
        <p style={{ maxWidth: '68ch', marginTop: 8, color: 'var(--ink)' }}>
          Ba mẹ cần tư vấn chọn kích thước xà đu, khung leo Pikler theo diện tích phòng, xem video quay thực tế tại xưởng hoặc báo phí ship hàng cồng kềnh về tỉnh? Liên hệ ngay qua Hotline, Zalo hoặc gửi phiếu bên dưới.
        </p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 16 }}>
          <a className="btn btn-wood" href="tel:0708659659">
            ☎ Gọi Hotline: 0708.659.659
          </a>
          <a className="btn btn-sun" href="https://zalo.me/0708659659" target="_blank" rel="noreferrer">
            💬 Chat Zalo ngay
          </a>
          <a className="btn btn-ghost" href="mailto:thegioixadu@gmail.com">
            ✉ Email: thegioixadu@gmail.com
          </a>
        </div>
      </section>

      {/* SECTION 2: LAYOUT 2 CỘT (BIỂU MẪU + 4 THẺ THÔNG TIN) */}
      <section
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: 18,
          marginTop: 20,
          alignItems: 'start'
        }}
      >
        {/* CỘT TRÁI: FORM TƯ VẤN */}
        <div className="cell" style={{ padding: 24 }}>
          <h2 style={{ fontSize: '1.4rem', marginBottom: 4 }}>Gửi Yêu Cầu Tư Vấn Cho Kenbo</h2>
          <p style={{ fontSize: '.9rem', color: 'var(--ink2)' }}>
            Chuyên viên Kenbo sẽ gọi điện hoặc nhắn Zalo tư vấn miễn phí trong vòng 15 phút.
          </p>

          {error && (
            <div className="verdict bad" style={{ marginTop: 12 }}>
              {error}
            </div>
          )}

          {createdLead && (
            <div className="verdict ok" style={{ marginTop: 12 }}>
              ✓ Đã ghi nhận yêu cầu tư vấn thành công! Mã yêu cầu: <strong>{createdLead.leadCode}</strong> ({createdLead.parentName} — {createdLead.zaloPhone}). Chuyên viên Kenbo sẽ liên hệ qua Zalo sớm nhất.
            </div>
          )}

          <form className="co" onSubmit={handleSubmit} style={{ marginTop: 8 }}>
            <label>
              Họ và tên ba mẹ
              <input
                value={parentName}
                onChange={(e) => setParentName(e.target.value)}
                placeholder="VD: Mẹ Minh Anh (mặc định: Phụ huynh Kenbo)"
              />
            </label>

            <label>
              Số điện thoại Zalo *
              <input
                required
                inputMode="tel"
                value={zaloPhone}
                onChange={(e) => setZaloPhone(e.target.value)}
                placeholder="09xx xxx xxx hoặc 0708659659"
              />
            </label>

            <label>
              Độ tuổi của bé *
              <select required value={childAge} onChange={(e) => setChildAge(e.target.value)}>
                {Array.from({ length: 10 }, (_, i) => `${i + 1} tuổi`).map((ag) => (
                  <option key={ag} value={ag}>
                    {ag}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Nội dung cần tư vấn / Lời nhắn
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="VD: Diện tích phòng khách nhà mình khoảng 3m x 4m, bé 3 tuổi muốn lắp xà đu hoặc Pikler..."
              />
            </label>

            <button type="submit" className="btn btn-wood" style={{ width: '100%', marginTop: 16 }} disabled={submitting}>
              {submitting ? 'Đang gửi yêu cầu...' : 'GỬI YÊU CẦU TƯ VẤN NGAY ➡'}
            </button>
          </form>
        </div>

        {/* CỘT PHẢI: 4 THẺ THÔNG TIN LIÊN HỆ */}
        <div style={{ display: 'grid', gap: 14 }}>
          <div className="cell">
            <h3>📞 Hotline &amp; Tổng Đài Tư Vấn</h3>
            <p style={{ marginTop: 6 }}>
              Hotline: <strong style={{ color: 'var(--clay)', fontSize: '1.08rem' }}>0708.659.659</strong>
              <br />
              Email: <strong>thegioixadu@gmail.com</strong>
            </p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
              <a className="btn btn-wood" style={{ padding: '7px 14px', fontSize: '.84rem', minHeight: '2.2rem' }} href="tel:0708659659">
                Gọi ngay
              </a>
              <a
                className="btn btn-sun"
                style={{ padding: '7px 14px', fontSize: '.84rem', minHeight: '2.2rem' }}
                href="https://zalo.me/0708659659"
                target="_blank"
                rel="noreferrer"
              >
                Chat Zalo
              </a>
            </div>
          </div>

          <div className="cell">
            <h3>🏬 Hệ Thống Showroom &amp; Kho Hàng</h3>
            <ul style={{ margin: '8px 0 0', paddingLeft: 18, color: 'var(--ink2)', fontSize: '.92rem', lineHeight: 1.6 }}>
              <li>
                <strong>Bình Dương:</strong> Bình Chuẩn 44, P. Bình Chuẩn, TP. Thuận An, Bình Dương
              </li>
              <li>
                <strong>TP. Hồ Chí Minh:</strong> 256/39/17M tổ 12, ấp 12, Xã Đông Thạnh, Huyện Hóc Môn
              </li>
              <li>
                <strong>Hà Nội:</strong> 18 Chính Kinh, P. Nhân Chính, Q. Thanh Xuân, Hà Nội
              </li>
            </ul>
          </div>

          <div className="cell">
            <h3>🕗 Thời Gian Phục Vụ</h3>
            <p style={{ marginTop: 6 }}>
              <strong>Thứ 2 – Chủ Nhật: 8:00 – 21:00</strong>
              <br />
              Hỗ trợ tư vấn kỹ thuật, gửi video xưởng và hướng dẫn lắp ráp ngoài giờ qua Zalo.
            </p>
          </div>

          <div className="cell">
            <h3>🔗 Kênh Hỗ Trợ Trực Tuyến Nhanh</h3>
            <p style={{ marginTop: 6 }}>
              Theo dõi hình ảnh thực tế tại xưởng &amp; feedback khách hàng trên các kênh chính thức:
            </p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
              <a
                className="btn btn-ghost"
                style={{ padding: '7px 14px', fontSize: '.84rem', minHeight: '2.2rem' }}
                href="https://zalo.me/0708659659"
                target="_blank"
                rel="noreferrer"
              >
                Zalo OA Kenbo
              </a>
              <a
                className="btn btn-ghost"
                style={{ padding: '7px 14px', fontSize: '.84rem', minHeight: '2.2rem' }}
                href="https://www.facebook.com"
                target="_blank"
                rel="noreferrer"
              >
                Fanpage Đồ Chơi Kenbo
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: BẢN ĐỒ SHOWROOM KENBO */}
      <div className="sec">
        <div>
          <h2>Bản đồ Showroom &amp; Kho Kenbo 3 Miền</h2>
          <p>Chọn khu vực để xem vị trí showroom &amp; kho hàng gần gia đình nhất.</p>
        </div>
      </div>

      <div className="chips">
        {SHOWROOMS.map((sr) => (
          <button
            key={sr.id}
            className={`chip ${activeMap.id === sr.id ? 'on' : ''}`}
            onClick={() => setActiveMap(sr)}
          >
            {sr.label}
          </button>
        ))}
      </div>

      <section className="cell" style={{ padding: 14 }}>
        <div style={{ fontWeight: 800, marginBottom: 10, color: 'var(--wood-d)' }}>
          📍 {activeMap.label}: {activeMap.address}
        </div>
        <iframe
          title={`Bản đồ ${activeMap.label}`}
          src={activeMap.mapUrl}
          style={{
            width: '100%',
            height: 380,
            border: 0,
            borderRadius: 16,
            display: 'block'
          }}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </section>
    </main>
  );
}
