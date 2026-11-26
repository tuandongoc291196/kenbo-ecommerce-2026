'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useStore, fmtVnd, areaM2 } from '@/context/StoreContext';

const CATS = [
  ['all', 'Tất cả'],
  ['xadu', 'Xà đu đa năng'],
  ['noi', 'Nôi gỗ'],
  ['pikler', 'Pikler gỗ'],
  ['ngua', 'Ngựa bập bênh'],
  ['xe', 'Xe chòi chân']
];

function CatalogContent() {
  const searchParams = useSearchParams();
  const { products, addCart } = useStore();

  const [cat, setCat] = useState(searchParams.get('cat') || 'all');
  const [q, setQ] = useState(searchParams.get('q') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'pop');
  const [fAge, setFAge] = useState(searchParams.get('age') || '');
  const [fArea, setFArea] = useState(searchParams.get('area') || '');
  const [fBudget, setFBudget] = useState(searchParams.get('budget') || '');

  useEffect(() => {
    setCat(searchParams.get('cat') || 'all');
    setQ(searchParams.get('q') || '');
    setFAge(searchParams.get('age') || '');
    setFArea(searchParams.get('area') || '');
    setFBudget(searchParams.get('budget') || '');
    setSort(searchParams.get('sort') || 'pop');
  }, [searchParams]);

  const ageRange = fAge ? fAge.split('-').map(Number) : null;
  const areaVal = fArea ? Number(fArea) : null;
  const budgetVal = fBudget ? Number(fBudget) : null;

  const filteredProducts = products
    .filter((p) => {
      if (cat !== 'all' && p.categoryId !== cat) return false;
      if (q) {
        const ql = q.toLowerCase();
        if (
          !p.name.toLowerCase().includes(ql) &&
          !p.categoryName.toLowerCase().includes(ql) &&
          !p.featureSummary.toLowerCase().includes(ql)
        ) {
          return false;
        }
      }
      if (ageRange && ageRange.length === 2) {
        if (p.ageMax < ageRange[0] || p.ageMin > ageRange[1]) return false;
      }
      if (areaVal !== null) {
        const ar = areaM2(p);
        if (areaVal === 99) {
          if (ar < 4) return false;
        } else if (ar > areaVal) return false;
      }
      if (budgetVal !== null) {
        if (budgetVal === 1000000 && p.price >= 1000000) return false;
        if (budgetVal === 3000000 && (p.price < 1000000 || p.price > 3000000)) return false;
        if (budgetVal === 99999999 && p.price <= 3000000) return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (sort === 'asc') return a.price - b.price;
      if (sort === 'desc') return b.price - a.price;
      if (sort === 'sale') {
        return (b.oldPrice ? 1 - b.price / b.oldPrice : 0) - (a.oldPrice ? 1 - a.price / a.oldPrice : 0);
      }
      return b.popularity - a.popularity;
    });

  return (
    <main className="wrap" style={{ paddingBottom: 40 }}>
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link href="/">Trang chủ</Link>
        <span>/</span>
        <span>Cửa hàng Đồ chơi gỗ Kenbo</span>
      </nav>

      <div className="sec" style={{ marginTop: 10 }}>
        <div>
          <h1 style={{ fontSize: '1.85rem' }}>Cửa hàng Đồ chơi gỗ vận động ({filteredProducts.length})</h1>
          <p>
            Toàn bộ sản phẩm gỗ tự nhiên chuẩn Warm Scandinavian. Bấm vào sản phẩm để xem thông số chi tiết, hoặc bấm 🥽 VR để ướm thử kích thước thật.
          </p>
        </div>
        <select className="sortsel" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sắp xếp">
          <option value="pop">Nổi bật nhất</option>
          <option value="asc">Giá thấp → cao</option>
          <option value="desc">Giá cao → thấp</option>
          <option value="sale">Giảm giá nhiều nhất</option>
        </select>
      </div>

      {/* Bộ lọc đa chiều */}
      <section className="finder" style={{ marginTop: 14 }}>
        <div className="grid">
          <label>
            Từ khóa sản phẩm
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Xà đu, Pikler, cũi..."
              style={{
                width: '100%',
                marginTop: 6,
                border: '1.5px solid var(--line)',
                borderRadius: 13,
                padding: '10px 12px',
                background: '#fff'
              }}
            />
          </label>
          <label>
            Độ tuổi của bé
            <select value={fAge} onChange={(e) => setFAge(e.target.value)}>
              <option value="">Mọi độ tuổi</option>
              <option value="0-2">0–2 tuổi</option>
              <option value="2-4">2–4 tuổi</option>
              <option value="4-7">4–7 tuổi</option>
              <option value="7-10">7–10 tuổi</option>
            </select>
          </label>
          <label>
            Diện tích góc chơi
            <select value={fArea} onChange={(e) => setFArea(e.target.value)}>
              <option value="">Tất cả diện tích</option>
              <option value="2">Dưới 2 m² (góc nhỏ)</option>
              <option value="4">2–4 m²</option>
              <option value="99">Trên 4 m² (phòng rộng)</option>
            </select>
          </label>
          <label>
            Ngân sách gia đình
            <select value={fBudget} onChange={(e) => setFBudget(e.target.value)}>
              <option value="">Mọi mức giá</option>
              <option value="1000000">Dưới 1 triệu</option>
              <option value="3000000">1–3 triệu</option>
              <option value="99999999">Trên 3 triệu</option>
            </select>
          </label>
        </div>
      </section>

      <div className="chips">
        {CATS.map(([cid, cname]) => (
          <button key={cid} className={`chip ${cat === cid ? 'on' : ''}`} onClick={() => setCat(cid)}>
            {cname}
          </button>
        ))}
        {(q || fAge || fArea || fBudget || cat !== 'all') && (
          <button
            className="chip"
            style={{ borderColor: 'var(--clay)', color: 'var(--clay)' }}
            onClick={() => {
              setCat('all');
              setQ('');
              setFAge('');
              setFArea('');
              setFBudget('');
            }}
          >
            ✕ Xóa bộ lọc
          </button>
        )}
      </div>

      <section className="grid-products" aria-live="polite">
        {filteredProducts.length === 0 ? (
          <div className="empty">
            Chưa có món nào khớp bộ lọc này. Ba mẹ thử nới ngân sách hoặc xóa bộ lọc nhé.
          </div>
        ) : (
          filteredProducts.map((p) => {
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
                    {p.categoryName} · Chiếm {areaM2(p).toFixed(1)} m² · {p.dimL}×{p.dimW}×{p.dimH} cm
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
                      🥽 VR
                    </Link>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </section>
    </main>
  );
}

export default function CatalogPage() {
  return (
    <Suspense fallback={<div className="wrap" style={{ padding: '40px 20px' }}>Đang tải danh mục sản phẩm...</div>}>
      <CatalogContent />
    </Suspense>
  );
}
