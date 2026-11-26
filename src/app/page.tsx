import React from 'react';
import { listBlogPosts, listProducts, listReviews } from '@/lib/db';
import HomeClient from '@/components/HomeClient';

export const dynamic = 'force-dynamic';

export default async function KenboHomePage() {
  const [{ products }, blogs, reviews] = await Promise.all([
    listProducts({ sort: 'pop' }),
    listBlogPosts(),
    listReviews()
  ]);

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://dochoikenbo.com';
  const orgJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Kenbo — Đồ chơi gỗ vận động & Montessori',
    url: siteUrl,
    logo: `${siteUrl}/uploads/products/hero-banner.png`,
    description:
      'Thương hiệu đồ chơi gỗ vận động, xà đu đa năng, khung leo Pikler và nội thất Montessori cho trẻ em Việt Nam.'
  };

  const websiteJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Kenbo Ecommerce 2026',
    url: siteUrl,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${siteUrl}/san-pham?q={search_term_string}`,
      'query-input': 'required name=search_term_string'
    }
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([orgJsonLd, websiteJsonLd]) }}
      />
      <HomeClient
        initialProducts={products}
        initialBlogs={blogs}
        initialReviews={reviews}
      />
    </>
  );
}
