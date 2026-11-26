'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Product, Review, useStore, fmtVnd, areaM2, mapProductToGameToy } from '@/context/StoreContext';
import Kenbo3DStudio from '@/components/Kenbo3DStudio';

export default function ProductDetailClient({
  product,
  relatedProducts,
  reviews
}: {
  product: Product;
  relatedProducts: Product[];
  reviews: Review[];
}) {
  const { addCart, openCheckout, openChatWithContext } = useStore();
  const [kb3dOpen, setKb3dOpen] = useState(false);
  const [kb3dTab, setKb3dTab] = useState<'3d' | 'room'>('room');

  const sale = product.oldPrice ? Math.round((1 - product.price / product.oldPrice) * 100) : 0;
  const gameToy = mapProductToGameToy(product.id);

  function openKb3d(tab: '3d' | 'room') {
    setKb3dTab(tab);
    setKb3dOpen(true);
  }

  return (
    <main className="wrap" style={{ paddingBottom: 48 }}>
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link href="/">Trang chủ</Link>
        <span>/</span>
        <Link href="/san-pham">Sản phẩm</Link>
        <span>/</span>
        <Link href={`/san-pham?cat=${product.categoryId}`}>{product.categoryName}</Link>
        <span>/</span>
        <span>{product.name}</span>
      </nav>

      <section className="cell" style={{ padding: 24, marginTop: 10 }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: 24,
            alignItems: 'start'
          }}
        >
          {/* CỘT TRÁI: ẢNH SẢN PHẨM + ĐIỂM KÍCH HOẠT 1 (BADGE NỔI PULSE) + ĐIỂM KÍCH HOẠT 2 (THUMBNAIL 3D 360°) */}
          <div>
            <div style={{ position: 'relative', borderRadius: 20, overflow: 'hidden', background: 'var(--surface2)', border: '1px solid var(--line)' }}>
              <img src={product.imageUrl} alt={product.name} style={{ width: '100%', aspectRatio: '1/1', objectFit: 'cover' }} />
              {sale > 0 && <span className="badge sale">−{sale}%</span>}
              <span className="badge age">Bé {product.ageLabel}</span>

              {/* Điểm kích hoạt 1: Badge nổi 3D · Đặt thử vào phòng bạn (pulse) */}
              <button
                type="button"
                className="kb3d-float-badge"
                onClick={() => openKb3d('room')}
              >
                <span className="kb3d-pulse-dot" />
                3D · Đặt thử vào phòng bạn
              </button>
            </div>

            {/* Dãy Thumbnail dưới ảnh — Ô đầu tiên là 3D · ↻ 360° */}
            <div className="kb3d-thumb-row">
              <button
                type="button"
                className="kb3d-thumb-3d"
                onClick={() => openKb3d('3d')}
              >
                <span style={{ fontSize: '1.25rem' }}>🔄</span>
                <strong>3D · ↻ 360°</strong>
                <small>Xoay &amp; AR</small>
              </button>
              <div className="kb3d-thumb-img active">
                <img src={product.imageUrl} alt={product.name} />
              </div>
              <button
                type="button"
                className="kb3d-thumb-3d"
                style={{ background: '#F2F7E3', borderColor: '#B9C98F', color: '#44542A' }}
                onClick={() => openKb3d('room')}
              >
                <span style={{ fontSize: '1.25rem' }}>🏠</span>
                <strong>Ướm phòng</strong>
                <small>So chiều cao</small>
              </button>
            </div>
          </div>

          {/* CỘT PHẢI: THÔNG TIN & ĐIỂM KÍCH HOẠT 3 (CARD TƯƠNG TÁC "CÓ VỪA PHÒNG NHÀ BẠN KHÔNG?") */}
          <div style={{ display: 'grid', gap: 12 }}>
            <span className="badge" style={{ position: 'static', alignSelf: 'start', justifySelf: 'start', background: '#F2F7E3', color: '#44542A' }}>
              {product.categoryName} · Còn {product.stockQty ?? 25} bộ tại xưởng
            </span>
            <h1 style={{ fontSize: 'clamp(1.6rem, 2.8vw, 2.2rem)' }}>{product.name}</h1>
            <div className="price" style={{ fontSize: '1.85rem' }}>
              {product.oldPrice > 0 && <s>{fmtVnd(product.oldPrice)}</s>}
              {fmtVnd(product.price)}
            </div>
            <p style={{ fontSize: '1rem', color: 'var(--ink)' }}>{product.featureSummary}</p>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 4 }}>
              <button className="btn btn-wood" style={{ flex: '1 1 180px' }} onClick={() => addCart(product.id)}>
                🛒 Thêm vào giỏ hàng
              </button>
              <button
                className="btn btn-sun"
                style={{ flex: '1 1 160px' }}
                onClick={() => {
                  addCart(product.id);
                  openCheckout();
                }}
              >
                ⚡ Mua ngay
              </button>
            </div>

            {/* Điểm kích hoạt 3: Card tương tác "Có vừa phòng nhà bạn không?" */}
            <button
              type="button"
              className="kb3d-fit-card"
              onClick={() => openKb3d('room')}
            >
              <div className="kb3d-fit-ic">🏠</div>
              <div style={{ flex: 1, textAlign: 'left' }}>
                <strong style={{ fontSize: '1.02rem', color: 'var(--ink)', display: 'block' }}>
                  Có vừa phòng nhà bạn không?
                </strong>
                <span style={{ fontSize: '.86rem', color: 'var(--ink2)', fontWeight: 700 }}>
                  Kích thước thật: <strong>Dài {product.dimL} × Rộng {product.dimW} × Cao {product.dimH} cm</strong> ({areaM2(product).toFixed(1)} m²) · Bấm để ướm 3D &amp; so chiều cao bé →
                </span>
              </div>
              <span className="btn btn-sage" style={{ padding: '6px 14px', fontSize: '.82rem', minHeight: '2.2rem', flex: 'none' }}>
                Ướm thử 3D
              </span>
            </button>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Link className="btn btn-ghost" style={{ flex: '1 1 180px' }} href={`/kenbo-hero?toy=${gameToy}`}>
                🎮 Chơi thử Đảo Vận Động
              </Link>
              <button
                className="btn btn-ghost"
                style={{ flex: '1 1 180px' }}
                onClick={() => openChatWithContext({ activeProductId: product.id })}
              >
                🐻 Hỏi Gấu Ca Cao
              </button>
            </div>

            <div className="btakeaway" style={{ margin: '6px 0 0' }}>
              <h4>📐 Thông số kỹ thuật &amp; An toàn 60 cm</h4>
              <ul>
                <li>Kích thước thực tế: <strong>Dài {product.dimL} × Rộng {product.dimW} × Cao {product.dimH} cm</strong> (Chiếm <strong>{areaM2(product).toFixed(2)} m²</strong> sàn).</li>
                <li>Tải trọng &amp; Kết cấu: <strong>{product.safetyLoad}</strong>.</li>
                <li>Khuyến nghị không gian: Chừa vùng đệm an toàn tối thiểu <strong>60 cm</strong> quanh khung và lót thảm êm.</li>
                <li>Đóng gói 3 lớp chống sốc · Tặng kèm lục giác + mã QR video lắp ráp 20–45 phút · Bảo hành khung gỗ 12 tháng.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Video thực tế */}
      <section style={{ marginTop: 28 }}>
        <h2 style={{ fontSize: '1.45rem', marginBottom: 12 }}>🎬 Video thực tế &amp; Hướng dẫn sử dụng</h2>
        {product.youtubeId && product.youtubeId.trim().length > 0 ? (
          <div className="cell" style={{ padding: 14 }}>
            <iframe
              className="video-frame"
              src={`https://www.youtube.com/embed/${product.youtubeId.trim()}?rel=0`}
              title={`Video ${product.name}`}
              allowFullScreen
            />
          </div>
        ) : (
          <div
            className="cell"
            style={{
              padding: '22px 24px',
              background: 'linear-gradient(135deg, #FFFDF7, #FFF6E2)',
              border: '1.5px dashed var(--wood)',
              display: 'flex',
              flexWrap: 'wrap',
              gap: 16,
              alignItems: 'center',
              justifyContent: 'space-between'
            }}
          >
            <div style={{ flex: '1 1 320px' }}>
              <div style={{ fontWeight: 900, fontSize: '1.05rem', color: 'var(--wood-d)', marginBottom: 4 }}>
                🎬 Video thực tế &amp; Hướng dẫn lắp đặt — Đang cập nhật
              </div>
              <p style={{ margin: 0, color: 'var(--ink2)', fontSize: '.92rem', lineHeight: 1.55 }}>
                Video quay thực tế và hướng dẫn chi tiết cho mẫu <strong>“{product.name}”</strong> hiện đang được đội ngũ Kenbo cập nhật. Ba mẹ có thể xoay xem <strong>Mô hình 3D 360°</strong> ngay trên trang hoặc nhắn <strong>Gấu Ca Cao / Zalo 0708.659.659</strong> để nhận ảnh &amp; video thực tế tại xưởng.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-sage" onClick={() => openKb3d('3d')}>
                🔄 Xem Mô hình 3D 360°
              </button>
              <button
                type="button"
                className="btn btn-sun"
                onClick={() => openChatWithContext({ activeProductId: product.id })}
              >
                🐻 Nhận video qua Zalo
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Đánh giá phụ huynh */}
      {reviews.length > 0 && (
        <section style={{ marginTop: 28 }}>
          <h2 style={{ fontSize: '1.45rem', marginBottom: 12 }}>⭐ Đánh giá từ Phụ huynh đã mua</h2>
          <div className="rev-grid">
            {reviews.map((r) => (
              <article key={r.id} className="rev">
                <div className="stars">★★★★★</div>
                <p>“{r.comment}”</p>
                <div className="who">✓ {r.reviewerName}</div>
                <div className="sub">{r.reviewerSub}</div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Sản phẩm tương tự */}
      {relatedProducts.length > 0 && (
        <section style={{ marginTop: 32 }}>
          <div className="sec" style={{ marginTop: 0 }}>
            <h2>Sản phẩm cùng nhóm &amp; Gợi ý ghép thêm</h2>
            <Link className="btn btn-ghost" href="/san-pham">
              Xem tất cả →
            </Link>
          </div>
          <div className="grid-products" style={{ marginTop: 14 }}>
            {relatedProducts.map((p) => (
              <article key={p.id} className="card">
                <Link href={`/san-pham/${p.id}`} className="ph">
                  <img src={p.imageUrl} alt={p.name} />
                  <span className="badge age">Bé {p.ageLabel}</span>
                </Link>
                <div className="body">
                  <h3>
                    <Link href={`/san-pham/${p.id}`} style={{ textDecoration: 'none', color: 'var(--ink)' }}>
                      {p.name}
                    </Link>
                  </h3>
                  <div className="price">{fmtVnd(p.price)}</div>
                  <div className="acts">
                    <button className="btn btn-wood" onClick={() => addCart(p.id)}>
                      + Giỏ hàng
                    </button>
                    <Link className="btn btn-ghost" href={`/vr-studio?product=${p.id}`}>
                      🥽 3D / VR
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* POP-UP #kb3d */}
      {kb3dOpen && (
        <div
          id="kb3d"
          className="modal show"
          onClick={(e) => e.target === e.currentTarget && setKb3dOpen(false)}
        >
          <div className="box kb3d-modal-box">
            <Kenbo3DStudio
              mode="modal"
              initialProductId={product.id}
              initialTab={kb3dTab}
              onClose={() => setKb3dOpen(false)}
            />
          </div>
        </div>
      )}
    </main>
  );
}
