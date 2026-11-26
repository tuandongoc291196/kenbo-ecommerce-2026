'use client';

import React from 'react';
import Link from 'next/link';
import { BlogPost, Product, useStore, fmtVnd, areaM2 } from '@/context/StoreContext';

export default function BlogDetailClient({
  post,
  relatedProducts,
  otherPosts
}: {
  post: BlogPost;
  relatedProducts: Product[];
  otherPosts: BlogPost[];
}) {
  const { addCart, openChatWithContext } = useStore();

  return (
    <main className="wrap" style={{ paddingBottom: 48 }}>
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link href="/">Trang chủ</Link>
        <span>/</span>
        <Link href="/blog">Cẩm nang Blog</Link>
        <span>/</span>
        <span>{post.title}</span>
      </nav>

      <article className="cell" style={{ padding: 26, marginTop: 10 }}>
        <div style={{ fontSize: '.88rem', fontWeight: 800, color: 'var(--wood-d)', marginBottom: 8 }}>
          {post.categoryName} · Bé {post.targetAge} · ⏱ {post.readTime} · ✍ {post.author} · 📅 {post.publishedDate}
        </div>
        <h1 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.25rem)', marginBottom: 14 }}>{post.title}</h1>
        <p style={{ fontSize: '1.05rem', color: 'var(--ink2)', fontWeight: 700, marginBottom: 18 }}>{post.excerpt}</p>

        <img
          src={post.coverImage}
          alt={post.title}
          style={{ width: '100%', maxHeight: 420, objectFit: 'cover', borderRadius: 20, marginBottom: 18 }}
        />

        {post.takeaways?.length > 0 && (
          <div className="btakeaway">
            <h4>💡 Điểm chính cho ba mẹ bận rộn:</h4>
            <ul>
              {post.takeaways.map((t, i) => (
                <li key={i}>{t}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="bcontent" dangerouslySetInnerHTML={{ __html: post.contentHtml }} />

        {relatedProducts.length > 0 && (
          <div className="bshop-box">
            <strong style={{ fontFamily: "'Baloo 2'", fontSize: '1.15rem' }}>
              🛒 Sản phẩm nhắc tới trong bài viết — Ướm thử vào phòng hoặc đặt mua ngay:
            </strong>
            <div className="bshop-grid">
              {relatedProducts.map((p) => (
                <div key={p.id} className="bmini">
                  <Link href={`/san-pham/${p.id}`}>
                    <img src={p.imageUrl} alt={p.name} />
                  </Link>
                  <div style={{ flex: 1 }}>
                    <Link
                      href={`/san-pham/${p.id}`}
                      style={{ fontSize: '.95rem', display: 'block', fontWeight: 800, color: 'var(--ink)', textDecoration: 'none' }}
                    >
                      {p.name}
                    </Link>
                    <span style={{ color: 'var(--clay)', fontWeight: 900, fontSize: '.9rem' }}>
                      {fmtVnd(p.price)}
                    </span>{' '}
                    · <small>Chiếm {areaM2(p).toFixed(1)} m²</small>
                    <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
                      <button
                        className="btn btn-wood"
                        style={{ padding: '5px 10px', fontSize: '.78rem', minHeight: '2rem' }}
                        onClick={() => addCart(p.id)}
                      >
                        + Giỏ hàng
                      </button>
                      <Link
                        className="btn btn-sun"
                        style={{ padding: '5px 10px', fontSize: '.78rem', minHeight: '2rem' }}
                        href={`/vr-studio?product=${p.id}`}
                      >
                        🥽 Ướm VR
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div style={{ marginTop: 22, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link className="btn btn-ghost" href="/blog">
            ← Xem thêm bài viết khác
          </Link>
          <button className="btn btn-sage" onClick={() => openChatWithContext()}>
            🐻 Tư vấn riêng cùng Gấu Ca Cao
          </button>
        </div>
      </article>

      {otherPosts.length > 0 && (
        <section style={{ marginTop: 32 }}>
          <h2 style={{ fontSize: '1.45rem', marginBottom: 12 }}>📖 Bài viết cẩm nang liên quan</h2>
          <div className="blog-grid">
            {otherPosts.map((b) => (
              <article key={b.id} className="bcard">
                <Link href={`/blog/${b.id}`} className="bph">
                  <img src={b.coverImage} alt={b.title} />
                  <span className="btag">{b.categoryName}</span>
                </Link>
                <div className="bbody">
                  <h3>
                    <Link href={`/blog/${b.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                      {b.title}
                    </Link>
                  </h3>
                  <p className="bex">{b.excerpt}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
