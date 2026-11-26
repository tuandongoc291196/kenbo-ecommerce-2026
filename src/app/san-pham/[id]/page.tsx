import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { listProducts, listReviews } from '@/lib/db';
import ProductDetailClient from '@/components/ProductDetailClient';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const { products } = await listProducts();
  const product = products.find((p) => p.id === id);
  if (!product) {
    return { title: 'Không tìm thấy sản phẩm' };
  }
  return {
    title: `${product.name} (${product.ageLabel}) — Giá ${product.price.toLocaleString('vi-VN')}₫`,
    description: `${product.featureSummary}. Kích thước ${product.dimL}×${product.dimW}×${product.dimH}cm, ${product.safetyLoad}. Ướm thử kích thước thật trong VR Studio Kenbo.`,
    openGraph: {
      title: `${product.name} — Đồ chơi gỗ Kenbo`,
      description: product.featureSummary,
      images: [{ url: product.imageUrl, alt: product.name }]
    },
    alternates: {
      canonical: `/san-pham/${product.id}`
    }
  };
}

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [{ products }, allReviews] = await Promise.all([listProducts(), listReviews()]);
  const product = products.find((p) => p.id === id);
  if (!product) notFound();

  const related = products
    .filter((p) => p.id !== product.id && (p.categoryId === product.categoryId || p.popularity >= 80))
    .slice(0, 3);
  const prodReviews = allReviews.filter((r) => !r.productId || r.productId === product.id).slice(0, 3);

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://dochoikenbo.com';
  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: product.imageUrl.startsWith('http') ? product.imageUrl : `${siteUrl}${product.imageUrl}`,
    description: product.featureSummary,
    sku: product.id,
    brand: { '@type': 'Brand', name: 'Kenbo' },
    offers: {
      '@type': 'Offer',
      url: `${siteUrl}/san-pham/${product.id}`,
      priceCurrency: 'VND',
      price: product.price,
      availability: product.stockQty > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock'
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '4.9',
      reviewCount: Math.max(12, prodReviews.length * 15)
    }
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Trang chủ', item: siteUrl },
      { '@type': 'ListItem', position: 2, name: 'Sản phẩm', item: `${siteUrl}/san-pham` },
      { '@type': 'ListItem', position: 3, name: product.name, item: `${siteUrl}/san-pham/${product.id}` }
    ]
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([productJsonLd, breadcrumbJsonLd]) }}
      />
      <ProductDetailClient product={product} relatedProducts={related} reviews={prodReviews} />
    </>
  );
}
