'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BlogPost, Product, Review, useStore, fmtVnd, areaM2 } from '@/context/StoreContext';

export default function HomeClient({
  initialProducts,
  initialBlogs,
  initialReviews
}: {
  initialProducts: Product[];
  initialBlogs: BlogPost[];
  initialReviews: Review[];
}) {
  const router = useRouter();
  const { addCart, openChatWithContext, categories } = useStore();

  const [fAge, setFAge] = useState('');
  const [fArea, setFArea] = useState('');
  const [fBudget, setFBudget] = useState('');
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);

  const featuredProducts = initialProducts.slice(0, 6);
  const featuredBlogs = initialBlogs.slice(0, 3);
  const quickCategories =
    categories.length > 0
      ? categories
      : Array.from(
          new Map(initialProducts.map((p) => [p.categoryId, { id: p.categoryId, name: p.categoryName, sortOrder: 0 }])).values()
        );

  function handleFinderSubmit() {
    const params = new URLSearchParams();
    if (fAge) params.set('age', fAge);
    if (fArea) params.set('area', fArea);
    if (fBudget) params.set('budget', fBudget);
    const qs = params.toString();
    router.push(qs ? `/san-pham?${qs}` : '/san-pham');
  }

  return (
    <main className="wrap" id="top">
      {/* HERO BENTO (4x2 đối xứng, ưu tiên SEO & sản phẩm) */}
      <section className="bento" aria-label="Giới thiệu sản phẩm Kenbo">
        <div className="cell hero">
          <img
            src="/uploads/products/hero-banner.png"
            alt="Bé vui chơi với đồ chơi gỗ vận động Kenbo trong phòng khách sáng sủa"
          />
          <div className="shade"></div>
          <div className="txt">
            <span className="pill">Gỗ tự nhiên · Cho bé 0–10 tuổi</span>
            <h1>Con vận động khỏe, nhà vẫn gọn xinh</h1>
            <p>
              Xà đu, Pikler, nôi gỗ và đồ chơi Montessori bằng gỗ tự nhiên — gia công tinh xảo tại xưởng Kenbo, tối ưu không gian cho gia đình Việt.
            </p>
            <div className="row">
              <Link className="btn btn-sun" href="/san-pham">
                Xem tất cả sản phẩm
              </Link>
              <a className="btn btn-ghost" href="#finder">
                Tìm món theo tuổi bé →
              </a>
            </div>
          </div>
        </div>

        <div className="cell">
          <div className="stars">★★★★★</div>
          <div className="bigstat">4.9/5</div>
          <p>
            từ <strong>10.000+ phụ huynh</strong> đã mua đồ chơi vận động Kenbo cho con.
          </p>
        </div>

        <button
          className="cell videocell"
          onClick={() => setActiveVideoId('OQ0oeUd9brk')}
          aria-label="Xem video không gian trải nghiệm Kenbo"
        >
          <img
            src="/uploads/products/video-thumb.webp"
            alt="Không gian trải nghiệm thực tế đầy ắp tiếng cười tại Kenbo"
          />
          <span className="play">▶</span>
          <span className="vtxt">
            <h3>Video thực tế</h3>
            <p>Không gian trải nghiệm thật — bé tự do vui chơi và vận động khoa học.</p>
          </span>
        </button>

        <div className="cell">
          <div className="ic" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#647646" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
              <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
            </svg>
          </div>
          <h3>Gỗ tự nhiên, mài nhẵn</h3>
          <p>Bề mặt mài mịn, các góc và mối nối bo tròn — không lo con trầy xước tay chân khi leo trèo.</p>
        </div>

        <div className="cell">
          <div className="ic" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#8F6537" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
              <path d="m9 12 2 2 4-4" />
            </svg>
          </div>
          <h3>An toàn là ô riêng</h3>
          <p>Mỗi sản phẩm ghi rõ độ tuổi, tải trọng và vùng an toàn quanh khung — ba mẹ kiểm tra trước, không mua mù.</p>
        </div>
      </section>

      {/* DANH MỤC CHỦ LỰC (SEO INTERNAL LINKS) */}
      <nav className="chips" aria-label="Danh mục sản phẩm chủ lực" style={{ margin: '14px 0 4px' }}>
        <Link className="chip on" href="/san-pham" style={{ textDecoration: 'none' }}>
          Tất cả ({initialProducts.length})
        </Link>
        {quickCategories.map((c) => (
          <Link
            key={c.id}
            className="chip"
            href={`/san-pham?cat=${encodeURIComponent(c.id)}`}
            style={{ textDecoration: 'none' }}
          >
            {c.name}
          </Link>
        ))}
      </nav>

      {/* TOY FINDER */}
      <section className="finder" id="finder" aria-label="Tìm đồ theo nhu cầu">
        <h2>Chưa biết chọn món nào? Trả lời 3 câu — 30 giây</h2>
        <p style={{ margin: 0, color: 'var(--ink2)' }}>
          Lọc theo tuổi của bé, diện tích góc chơi và ngân sách của gia đình.
        </p>
        <div className="grid">
          <label>
            Bé bao nhiêu tuổi?
            <select value={fAge} onChange={(e) => setFAge(e.target.value)}>
              <option value="">Mọi độ tuổi</option>
              <option value="0-2">0–2 tuổi</option>
              <option value="2-4">2–4 tuổi</option>
              <option value="4-7">4–7 tuổi</option>
              <option value="7-10">7–10 tuổi</option>
            </select>
          </label>
          <label>
            Góc chơi rộng khoảng?
            <select value={fArea} onChange={(e) => setFArea(e.target.value)}>
              <option value="">Bao nhiêu cũng được</option>
              <option value="2">Dưới 2 m² (góc nhỏ)</option>
              <option value="4">2–4 m²</option>
              <option value="99">Trên 4 m² (phòng rộng)</option>
            </select>
          </label>
          <label>
            Ngân sách?
            <select value={fBudget} onChange={(e) => setFBudget(e.target.value)}>
              <option value="">Mọi mức giá</option>
              <option value="1000000">Dưới 1 triệu</option>
              <option value="3000000">1–3 triệu</option>
              <option value="99999999">Trên 3 triệu</option>
            </select>
          </label>
          <button className="btn btn-wood go" onClick={handleFinderSubmit}>
            Tìm món phù hợp →
          </button>
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <div className="sec">
        <div>
          <h2>Sản phẩm nổi bật ({initialProducts.length} mẫu gỗ tự nhiên)</h2>
          <p>
            Giá chính thức từ xưởng Kenbo. Bấm vào từng sản phẩm để xem trang chi tiết, thông số an toàn 50 cm và video thực tế.
          </p>
        </div>
        <Link className="btn btn-ghost" href="/san-pham">
          Xem tất cả {initialProducts.length} sản phẩm →
        </Link>
      </div>

      <section className="grid-products" style={{ marginTop: 16 }}>
        {featuredProducts.map((p) => {
          const sale = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
          return (
            <article key={p.id} className="card">
              <Link href={`/san-pham/${p.id}`} className="ph">
                <img src={p.imageUrl} alt={p.name} />
                {sale > 0 && <span className="badge sale">−{sale}%</span>}
                <span className="badge age">Bé {p.ageLabel}</span>
              </Link>
              <div className="body">
                <h3>
                  <Link href={`/san-pham/${p.id}`} style={{ textDecoration: 'none', color: 'var(--ink)' }}>
                    {p.name}
                  </Link>
                </h3>
                <div className="meta">
                  {p.categoryName} · Chiếm {areaM2(p).toFixed(1)} m² · Cao {p.dimH} cm
                </div>
                <div className="price">
                  {p.oldPrice > 0 && <s>{fmtVnd(p.oldPrice)}</s>}
                  {fmtVnd(p.price)}
                </div>
                <div className="acts">
                  <button className="btn btn-wood" onClick={() => addCart(p.id)}>
                    Thêm vào giỏ
                  </button>
                  <Link className="btn btn-ghost" href={`/vr-studio?product=${p.id}`}>
                    🥽 Ướm VR
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {/* CONVERSION SPOTLIGHT: VR STUDIO + GAME KENBO HERO */}
      <section
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
          gap: 16,
          marginTop: 34
        }}
      >
        <div className="cell vrcell" style={{ padding: 24 }}>
          <span className="badge" style={{ position: 'static', background: '#fff', color: 'var(--wood-d)' }}>
            CÔNG CỤ ĐO PHÒNG 1:1
          </span>
          <h2 style={{ marginTop: 10, fontSize: '1.45rem' }}>🥽 VR Studio — Đặt thử vào phòng nhà mình</h2>
          <p style={{ marginTop: 8 }}>
            Nhập chiều dài × rộng phòng khách, kéo đặt mô hình 3D WebGL đúng tỉ lệ thật, kiểm tra vùng đệm an toàn 50 cm và so chiều cao trực tiếp với bé.
          </p>
          <p style={{ marginTop: 14 }}>
            <Link className="btn btn-wood" href="/vr-studio">
              Mở Phòng thử VR 3D →
            </Link>
          </p>
        </div>

        <div className="cell gamecell" style={{ padding: 24 }}>
          <span className="badge" style={{ position: 'static', background: 'var(--sage-d)', color: '#fff' }}>
            VẬN ĐỘNG ĐỔI VOUCHER THẬT
          </span>
          <h2 style={{ marginTop: 10, fontSize: '1.45rem' }}>🎮 Game Kenbo Hero 2.0</h2>
          <p style={{ marginTop: 8 }}>
            Trải nghiệm trang Game riêng biệt cho bé: tập theo nhịp đếm chống lướt, vượt 5 đảo nhiệm vụ tuần tự, chinh phục 3 cấp độ Mini-game để nhận Voucher tới 500.000₫!
          </p>
          <p style={{ marginTop: 14 }}>
            <Link className="btn btn-sun" href="/kenbo-hero">
              Chơi Game Kenbo Hero →
            </Link>
          </p>
        </div>
      </section>

      {/* FEATURED BLOG POSTS */}
      <div className="sec">
        <div>
          <h2>📖 Cẩm nang Vận động &amp; Montessori</h2>
          <p>
            Kinh nghiệm chọn đồ chơi gỗ theo từng giai đoạn phát triển, bố trí góc chơi chung cư và hướng dẫn lắp ráp an toàn.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className="btn btn-ghost" onClick={() => openChatWithContext()}>
            🐻 Hỏi Gấu Ca Cao
          </button>
          <Link className="btn btn-wood" href="/blog">
            Xem tất cả bài viết →
          </Link>
        </div>
      </div>

      <section className="blog-grid">
        {featuredBlogs.map((post, idx) => (
          <article key={post.id} className={`bcard ${idx === 0 ? 'feat' : ''}`}>
            <Link href={`/blog/${post.id}`} className="bph">
              <img src={post.coverImage} alt={post.title} />
              <span className="btag">{post.categoryName}</span>
              <span className="bage">Bé {post.targetAge}</span>
            </Link>
            <div className="bbody">
              <div className="bmeta">
                <span>⏱ {post.readTime}</span>
                <span>·</span>
                <span>✍ {post.author}</span>
              </div>
              <h3>
                <Link href={`/blog/${post.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                  {post.title}
                </Link>
              </h3>
              <p className="bex">{post.excerpt}</p>
              <div className="bfoot">
                <span style={{ fontSize: '.8rem', color: 'var(--ink2)', fontWeight: 800 }}>
                  Gợi ý {post.relatedProductIds?.length || 0} sản phẩm
                </span>
                <Link
                  href={`/blog/${post.id}`}
                  className="btn btn-wood"
                  style={{ padding: '8px 14px', fontSize: '.85rem', minHeight: '2.25rem' }}
                >
                  Đọc cẩm nang →
                </Link>
              </div>
            </div>
          </article>
        ))}
      </section>

      {/* REVIEWS */}
      <div className="sec" id="reviews">
        <div>
          <h2>Ba mẹ nói gì về Kenbo</h2>
          <p>Đánh giá 4.9/5 — hơn 10.000 phụ huynh tin dùng trên toàn quốc.</p>
        </div>
      </div>
      <section className="rev-grid">
        {initialReviews.slice(0, 2).map((r) => (
          <article key={r.id} className="rev">
            <div className="stars">★★★★★</div>
            <p>“{r.comment}”</p>
            <div className="who">✓ {r.reviewerName}</div>
            <div className="sub">{r.reviewerSub}</div>
          </article>
        ))}
        <div className="rev-photo">
          <img
            src="/uploads/products/review-photo.webp"
            alt="Các bé vui chơi thật với khung vận động Kenbo"
          />
        </div>
        {initialReviews.slice(2).map((r) => (
          <article key={r.id} className="rev">
            <div className="stars">★★★★★</div>
            <p>“{r.comment}”</p>
            <div className="who">✓ {r.reviewerName}</div>
            <div className="sub">{r.reviewerSub}</div>
          </article>
        ))}
      </section>

      {/* SERVICES */}
      <section className="svc" aria-label="Dịch vụ">
        <div className="cell">
          <div className="ic">💵</div>
          <h3>Thanh toán linh hoạt</h3>
          <p>Đồng kiểm hàng khi nhận (COD), hoặc chuyển khoản VietQR / VNPay nhanh chóng.</p>
        </div>
        <div className="cell">
          <div className="ic">🚚</div>
          <h3>Giao hàng toàn quốc</h3>
          <p>Đóng gói 3 lớp chống sốc; hệ thống tự động ước tính phí ship hàng gỗ cồng kềnh theo tỉnh thành.</p>
        </div>
        <div className="cell">
          <div className="ic">🔧</div>
          <h3>Tự lắp theo video</h3>
          <p>Mỗi bộ kèm sẵn khóa lục giác và video lắp ráp từng bước — hoàn thiện trong 20–45 phút.</p>
        </div>
        <div className="cell">
          <div className="ic">↩️</div>
          <h3>Bảo hành 12 tháng</h3>
          <p>Bảo hành kết cấu khung gỗ 12 tháng; 1 đổi 1 miễn phí nếu nứt gãy do vận chuyển.</p>
        </div>
      </section>

      {/* VIDEO MODAL */}
      {activeVideoId && (
        <div className="modal show" onClick={(e) => e.target === e.currentTarget && setActiveVideoId(null)}>
          <div className="box">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h2 style={{ fontSize: '1.3rem' }}>Video thực tế từ Kenbo</h2>
              <button className="xbtn" onClick={() => setActiveVideoId(null)}>
                ✕
              </button>
            </div>
            <iframe
              className="video-frame"
              src={`https://www.youtube.com/embed/${activeVideoId}?rel=0`}
              title="Video Kenbo"
              allowFullScreen
            />
          </div>
        </div>
      )}
    </main>
  );
}
