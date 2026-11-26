import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { listBlogPosts, listProducts } from '@/lib/db';
import BlogDetailClient from '@/components/BlogDetailClient';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const posts = await listBlogPosts();
  const post = posts.find((b) => b.id === slug);
  if (!post) return { title: 'Không tìm thấy bài viết' };

  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      type: 'article',
      title: post.title,
      description: post.excerpt,
      images: [{ url: post.coverImage, alt: post.title }]
    },
    alternates: {
      canonical: `/blog/${post.id}`
    }
  };
}

export default async function BlogDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [posts, { products }] = await Promise.all([listBlogPosts(), listProducts()]);
  const post = posts.find((b) => b.id === slug);
  if (!post) notFound();

  const relatedProducts = (post.relatedProductIds || [])
    .map((pid) => products.find((p) => p.id === pid))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const otherPosts = posts.filter((b) => b.id !== post.id).slice(0, 3);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://dochoikenbo.com';

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.excerpt,
    image: `${siteUrl}${post.coverImage}`,
    author: { '@type': 'Person', name: post.author },
    publisher: { '@type': 'Organization', name: 'Kenbo' },
    mainEntityOfPage: `${siteUrl}/blog/${post.id}`
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Trang chủ', item: siteUrl },
      { '@type': 'ListItem', position: 2, name: 'Cẩm nang Blog', item: `${siteUrl}/blog` },
      { '@type': 'ListItem', position: 3, name: post.title, item: `${siteUrl}/blog/${post.id}` }
    ]
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([articleJsonLd, breadcrumbJsonLd]) }}
      />
      <BlogDetailClient post={post} relatedProducts={relatedProducts} otherPosts={otherPosts} />
    </>
  );
}
