import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Về Kenbo — Câu chuyện thương hiệu & Triết lý chế tác gỗ Montessori',
  description:
    'Kenbo – Ươm mầm vận động – Sáng tạo tự nhiên. Tìm hiểu sứ mệnh, triết lý chế tác gỗ tự nhiên an toàn và 5 dòng sản phẩm chủ lực dành cho hơn 10.000 gia đình Việt.',
  alternates: {
    canonical: '/ve-kenbo'
  }
};

const GALLERY_ITEMS = [
  { src: '/uploads/products/hero-banner.png', cap: 'Không gian vận động Kenbo tại nhà' },
  { src: '/uploads/products/review-photo.webp', cap: 'Khoảnh khắc bé vui chơi thực tế' },
  { src: '/uploads/products/xadu-full.webp', cap: 'Xà đu đa năng gỗ tự nhiên Kenbo' },
  { src: '/uploads/products/pikler-flex.webp', cap: 'Tổ hợp Pikler biến hình đa góc' },
  { src: '/uploads/products/pikler-tri.webp', cap: 'Khung leo tam giác mài nhẵn bo tròn' },
  { src: '/uploads/products/bed-house.webp', cap: 'Giường ngôi nhà chuẩn Montessori' },
  { src: '/uploads/products/crib-fold.webp', cap: 'Nôi cũi gỗ gấp gọn thông minh' },
  { src: '/uploads/products/horse-guard.webp', cap: 'Ngựa bập bênh có vòng bảo vệ' },
  { src: '/uploads/products/ride-fox.webp', cap: 'Xe chòi chân gỗ tạo hình ngộ nghĩnh' }
];

export default function AboutKenboPage() {
  return (
    <main className="wrap" style={{ paddingBottom: 48 }}>
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link href="/">Trang chủ</Link>
        <span>/</span>
        <span>Về Kenbo</span>
      </nav>

      {/* SECTION 1: HERO BANNER 2 CỘT */}
      <section
        className="cell"
        style={{
          marginTop: 10,
          padding: 26,
          background: 'linear-gradient(135deg, #FFFDF7, #FFF4DB)'
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: 24,
            alignItems: 'center'
          }}
        >
          <div style={{ display: 'grid', gap: 14 }}>
            <span
              className="badge"
              style={{
                position: 'static',
                justifySelf: 'start',
                background: '#EAF2D8',
                color: '#44542A',
                border: '1px solid #B9C98F'
              }}
            >
              🌿 CÂU CHUYỆN THƯƠNG HIỆU
            </span>
            <h1 style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.45rem)', color: 'var(--ink)' }}>
              Kenbo – Ươm Mầm Vận Động – Sáng Tạo Tự Nhiên
            </h1>
            <div style={{ color: 'var(--ink2)', fontSize: '.98rem', lineHeight: 1.65 }}>
              <strong style={{ color: 'var(--wood-d)', display: 'block', marginBottom: 4 }}>
                VỀ ĐỒ CHƠI KENBO
              </strong>
              Kenbo là đơn vị tiên phong sản xuất và phân phối thiết bị đồ chơi vận động gỗ tự nhiên thông minh Montessori tại Việt Nam. Chúng tôi kiến tạo những góc chơi ấm áp chuẩn Scandinavian ngay trong phòng khách gia đình, giúp con rời xa màn hình TV/iPad để lớn lên khỏe mạnh, tự tin và giàu trí tưởng tượng.
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: 10,
                marginTop: 4
              }}
            >
              <div className="cell" style={{ padding: 14, textAlign: 'center', boxShadow: 'none' }}>
                <div className="bigstat" style={{ fontSize: '1.55rem' }}>+10.000</div>
                <small style={{ color: 'var(--ink2)', fontWeight: 700 }}>Gia đình Việt tin dùng</small>
              </div>
              <div className="cell" style={{ padding: 14, textAlign: 'center', boxShadow: 'none' }}>
                <div className="bigstat" style={{ fontSize: '1.55rem', color: 'var(--sage-d)' }}>99%</div>
                <small style={{ color: 'var(--ink2)', fontWeight: 700 }}>Phụ huynh hài lòng</small>
              </div>
              <div className="cell" style={{ padding: 14, textAlign: 'center', boxShadow: 'none' }}>
                <div className="bigstat" style={{ fontSize: '1.55rem', color: 'var(--clay)' }}>5+</div>
                <small style={{ color: 'var(--ink2)', fontWeight: 700 }}>Dòng sản phẩm gỗ chuyên biệt</small>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 4 }}>
              <Link className="btn btn-wood" href="/san-pham">
                Khám phá sản phẩm
              </Link>
              <Link className="btn btn-sun" href="/vr-studio">
                Ướm thử phòng VR 3D
              </Link>
              <Link className="btn btn-ghost" href="/lien-he">
                Liên hệ tư vấn
              </Link>
            </div>
          </div>

          <div style={{ display: 'grid', gap: 12 }}>
            <div style={{ borderRadius: 22, overflow: 'hidden', border: '1.5px solid var(--line)' }}>
              <img
                src="/uploads/products/hero-banner.png"
                alt="Không gian lớn khôn của bé cùng đồ chơi gỗ Kenbo"
                style={{ width: '100%', aspectRatio: '16/10', objectFit: 'cover' }}
              />
            </div>
            <div style={{ borderRadius: 22, overflow: 'hidden', border: '1.5px solid var(--line)' }}>
              <img
                src="/uploads/products/review-photo.webp"
                alt="Các bé vui chơi vận động thực tế tại nhà"
                style={{ width: '100%', aspectRatio: '16/8', objectFit: 'cover' }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: SỨ MỆNH, MỤC TIÊU & TRIẾT LÝ CHẾ TÁC (BENTO 3 CỘT) */}
      <div className="sec">
        <div>
          <h2>Sứ mệnh, Mục tiêu &amp; Triết lý chế tác</h2>
          <p>Mỗi thanh gỗ rời xưởng Kenbo đều trải qua quy trình khoan CNC chính xác và xử lý bề mặt an toàn cho trẻ nhỏ.</p>
        </div>
      </div>

      <section
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 16,
          marginTop: 14
        }}
      >
        <div className="cell" style={{ display: 'grid', gap: 8, alignContent: 'start' }}>
          <div className="ic">⭐</div>
          <h3>SỨ MỆNH</h3>
          <p>
            Mang đồ chơi vận động gỗ tự nhiên an toàn chuẩn Montessori đến từng tổ ấm Việt, giúp trẻ phát triển toàn diện thể chất thô, khả năng giữ thăng bằng và tinh thần độc lập từ những năm đầu đời.
          </p>
        </div>

        <div className="cell" style={{ display: 'grid', gap: 8, alignContent: 'start' }}>
          <div className="ic">⭐</div>
          <h3>TRIẾT LÝ CHẾ TÁC</h3>
          <p>
            Tôn trọng vẻ đẹp thuần khiết của vân gỗ tự nhiên: toàn bộ góc cạnh và mối nối được mài nhẵn mịn, bo tròn an toàn, lỗ vít âm CNC khít chuẩn xác, không mùi sơn độc hại kể cả với bé hay ngậm thành cũi.
          </p>
        </div>

        <div className="cell" style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
          <img
            src="/uploads/products/pikler-tri.webp"
            alt="Gỗ tự nhiên mài nhẵn an toàn Kenbo"
            style={{ width: '100%', height: 150, objectFit: 'cover', borderRadius: 14 }}
          />
          <h3>⭐ NỘI DUNG</h3>
          <p>
            Kết hợp kiến thức giáo dục sớm Emmi Pikler – Montessori cùng công nghệ mô phỏng VR 1:1 và Game vận động Kenbo Hero để ba mẹ chọn đúng đồ vừa phòng, vừa tuổi và con chơi bền nhiều năm.
          </p>
        </div>

        <div
          className="cell"
          style={{
            gridColumn: '1 / -1',
            background: '#FFFDF6',
            border: '1.5px solid var(--sun)',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: 18,
            alignItems: 'center'
          }}
        >
          <div>
            <h3>⭐ MỤC TIÊU</h3>
            <p style={{ marginTop: 6 }}>
              Trở thành người bạn đồng hành tin cậy của 50.000+ gia đình Việt trong hành trình xây dựng tuổi thơ năng động, giảm thời gian thiết bị điện tử cho trẻ từ 0–10 tuổi thông qua không gian vận động tại nhà.
            </p>
          </div>
          <img
            src="/uploads/products/xadu-full.webp"
            alt="Xà đu đa năng Kenbo cho bé vận động"
            style={{ width: '100%', maxHeight: 190, objectFit: 'cover', borderRadius: 16 }}
          />
        </div>
      </section>

      {/* SECTION 3: 5 DÒNG SẢN PHẨM CHỦ LỰC & GIÁ TRỊ CAM KẾT */}
      <div className="sec">
        <div>
          <h2>5 Dòng sản phẩm chủ lực &amp; Giá trị cam kết</h2>
          <p>Chạm trực tiếp vào từng dòng sản phẩm để xem mẫu mã, kích thước VR và độ tuổi phù hợp.</p>
        </div>
      </div>

      <section className="cell" style={{ marginTop: 14, padding: 24 }}>
        <span className="badge" style={{ position: 'static', background: 'var(--sun)', color: 'var(--ink)' }}>
          NỔI BẬT
        </span>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: 14,
            marginTop: 14
          }}
        >
          <div style={{ background: 'var(--surface2)', padding: 16, borderRadius: 16, border: '1px solid var(--line)' }}>
            <strong>★ Đội ngũ thợ tay nghề cao</strong>
            <p style={{ marginTop: 6, fontSize: '.9rem', color: 'var(--ink2)' }}>
              Gia công trực tiếp tại xưởng Kenbo, kiểm định độ chắc chắn khung gỗ và tải trọng trước khi đóng gói 3 lớp giao toàn quốc.
            </p>
          </div>
          <div style={{ background: 'var(--surface2)', padding: 16, borderRadius: 16, border: '1px solid var(--line)' }}>
            <strong>💬 Lắng nghe &amp; cải tiến liên tục</strong>
            <p style={{ marginTop: 6, fontSize: '.9rem', color: 'var(--ink2)' }}>
              Cập nhật thiết kế gấp gọn tối ưu cho căn hộ chung cư nhỏ và hoàn thiện video hướng dẫn tự lắp nhanh trong 20–45 phút.
            </p>
          </div>
          <div style={{ background: 'var(--surface2)', padding: 16, borderRadius: 16, border: '1px solid var(--line)' }}>
            <strong>🌿 Thuần khiết từ tự nhiên &amp; bảo vệ môi trường</strong>
            <p style={{ marginTop: 6, fontSize: '0.9rem', color: 'var(--ink2)' }}>
              Sử dụng nguồn gỗ tự nhiên bền bỉ, thân thiện sức khỏe trẻ nhỏ, tái sử dụng qua nhiều thế hệ anh chị em trong nhà.
            </p>
          </div>
        </div>

        <div className="chips" style={{ marginTop: 18, marginBottom: 0 }}>
          <Link className="chip on" href="/san-pham?cat=xadu" style={{ textDecoration: 'none' }}>
            Xà đu đa năng
          </Link>
          <Link className="chip" href="/san-pham?cat=noi" style={{ textDecoration: 'none' }}>
            Nôi cũi gỗ
          </Link>
          <Link className="chip" href="/san-pham?cat=pikler" style={{ textDecoration: 'none' }}>
            Pikler gỗ
          </Link>
          <Link className="chip" href="/san-pham?cat=xe" style={{ textDecoration: 'none' }}>
            Xe chòi chân gỗ
          </Link>
          <Link className="chip" href="/san-pham?cat=ngua" style={{ textDecoration: 'none' }}>
            Ngựa bập bênh gỗ
          </Link>
        </div>
      </section>

      {/* SECTION 4: THƯ VIỆN ẢNH NHÀ XƯỞNG & TRẢI NGHIỆM THỰC TẾ (GRID 3x3) */}
      <div className="sec">
        <div>
          <h2>Thư viện Nhà xưởng &amp; Khoảnh khắc thực tế</h2>
          <p>Hình ảnh sản phẩm gỗ tự nhiên từ xưởng sản xuất Kenbo đến không gian vui chơi của gia đình Việt.</p>
        </div>
        <Link className="btn btn-wood" href="/lien-he">
          Liên hệ đặt xưởng &amp; xem mẫu →
        </Link>
      </div>

      <section
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: 14,
          marginTop: 14
        }}
      >
        {GALLERY_ITEMS.map((item, idx) => (
          <figure
            key={idx}
            className="cell"
            style={{ padding: 10, margin: 0, display: 'grid', gap: 8 }}
          >
            <img
              src={item.src}
              alt={item.cap}
              style={{ width: '100%', aspectRatio: '4/3', objectFit: 'cover', borderRadius: 14 }}
            />
            <figcaption style={{ fontSize: '.86rem', fontWeight: 800, color: 'var(--ink2)', textAlign: 'center' }}>
              {item.cap}
            </figcaption>
          </figure>
        ))}
      </section>

      <section
        className="cell"
        style={{
          marginTop: 28,
          padding: 26,
          background: 'linear-gradient(135deg, #FFE9B8, #EAF2D8)',
          textAlign: 'center'
        }}
      >
        <h2 style={{ fontSize: '1.55rem' }}>Cần tư vấn góc chơi phù hợp diện tích phòng nhà mình?</h2>
        <p style={{ maxWidth: '60ch', margin: '8px auto 16px', color: 'var(--ink)' }}>
          Đội ngũ kỹ thuật &amp; tư vấn Kenbo sẵn sàng đo đạc kích thước phòng, gửi video quay thực tế tại xưởng và báo phí ship ưu đãi nhất.
        </p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link className="btn btn-wood" href="/lien-he">
            Liên hệ Kenbo ngay →
          </Link>
          <Link className="btn btn-ghost" href="/vr-studio">
            Tự ướm thử trong VR Studio
          </Link>
        </div>
      </section>
    </main>
  );
}
