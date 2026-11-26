'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useStore } from '@/context/StoreContext';
import Kenbo3DStudio from '@/components/Kenbo3DStudio';

function VrStudioContent() {
  const searchParams = useSearchParams();
  const { products } = useStore();
  const initialPid = searchParams.get('product') || 'xadu-full';
  const initialTab = searchParams.get('tab') === '3d' ? '3d' : 'room';
  const [selectedPid, setSelectedPid] = useState(initialPid);

  return (
    <main className="wrap" style={{ paddingBottom: 48 }}>
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link href="/">Trang chủ</Link>
        <span>/</span>
        <span>VR Studio &amp; Phòng trưng bày 3D / AR 1:1</span>
      </nav>

      <div className="sec" style={{ marginTop: 10 }}>
        <div>
          <h1 style={{ fontSize: '1.85rem' }}>VR Studio 3D &amp; Ướm thử Phòng Thực Tế</h1>
          <p>
            Xoay mô hình 3D 360°, đặt thử qua Camera AR 1:1 trên điện thoại hoặc ướm thử kích thước thật vào căn phòng cạnh Gấu Kenbo cao đúng bằng bé.
          </p>
        </div>
      </div>

      {/* Thanh chọn nhanh các sản phẩm phía trên */}
      {products.length > 0 && (
        <div className="chips" style={{ marginBottom: 14 }}>
          {products.slice(0, 8).map((p) => (
            <button
              key={p.id}
              className={`chip ${selectedPid === p.id ? 'on' : ''}`}
              onClick={() => setSelectedPid(p.id)}
            >
              {p.name}
            </button>
          ))}
        </div>
      )}

      <section className="cell" style={{ padding: 20 }}>
        <Kenbo3DStudio
          mode="page"
          initialProductId={selectedPid}
          initialTab={initialTab}
        />
      </section>
    </main>
  );
}

export default function VrStudioPage() {
  return (
    <Suspense fallback={<div className="wrap" style={{ padding: '40px 20px' }}>Đang khởi tạo Phòng trưng bày 3D &amp; AR...</div>}>
      <VrStudioContent />
    </Suspense>
  );
}
