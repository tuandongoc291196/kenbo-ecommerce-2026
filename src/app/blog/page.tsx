'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useStore } from '@/context/StoreContext';

const BLOG_CATS = [
  ['all', 'Tất cả bài viết'],
  ['goc-choi', '🏢 Góc chơi chung cư'],
  ['van-dong', '🧗 Vận động theo độ tuổi'],
  ['montessori', '🌱 Giáo dục Montessori'],
  ['lap-rap', '🔧 Lắp ráp & Bảo quản']
];

export default function BlogIndexPage() {
  const { blogs, openChatWithContext } = useStore();
  const [blogCat, setBlogCat] = useState('all');

  const filtered = blogs.filter((b) => blogCat === 'all' || b.category === blogCat);

  return (
    <main className="wrap" style={{ paddingBottom: 48 }}>
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link href="/">Trang chủ</Link>
        <span>/</span>
        <span>📖 Cẩm nang Vận động &amp; Montessori</span>
      </nav>

      <div className="sec" style={{ marginTop: 10 }}>
        <div>
          <h1 style={{ fontSize: '1.85rem' }}>📖 Cẩm nang Vận động &amp; Montessori Kenbo</h1>
          <p>
            Kinh nghiệm chọn đồ chơi gỗ theo từng giai đoạn phát triển, cách bố trí góc chơi chung cư dưới 15m² và hướng dẫn lắp ráp an toàn tại nhà.
          </p>
        </div>
        <button className="btn btn-ghost" onClick={() => openChatWithContext()}>
          🐻 Hỏi Gấu Ca Cao tư vấn riêng
        </button>
      </div>

      <div className="chips">
        {BLOG_CATS.map(([bc, bname]) => (
          <button key={bc} className={`chip ${blogCat === bc ? 'on' : ''}`} onClick={() => setBlogCat(bc)}>
            {bname}
          </button>
        ))}
      </div>

      <section className="blog-grid">
        {filtered.map((post, idx) => (
          <article key={post.id} className={`bcard ${idx === 0 && blogCat === 'all' ? 'feat' : ''}`}>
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
                <span>·</span>
                <span>📅 {post.publishedDate}</span>
              </div>
              <h3>
                <Link href={`/blog/${post.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                  {post.title}
                </Link>
              </h3>
              <p className="bex">{post.excerpt}</p>
              <div className="bfoot">
                <span style={{ fontSize: '.8rem', color: 'var(--ink2)', fontWeight: 800 }}>
                  Gợi ý {post.relatedProductIds?.length || 0} món đồ chơi kèm bài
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
    </main>
  );
}
