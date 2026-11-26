import type { MetadataRoute } from 'next';
import { listBlogPosts, listProducts } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://dochoikenbo.com';
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, lastModified: now, changeFrequency: 'daily', priority: 1.0 },
    { url: `${siteUrl}/san-pham`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${siteUrl}/vr-studio`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${siteUrl}/kenbo-hero`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${siteUrl}/blog`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${siteUrl}/ve-kenbo`, lastModified: now, changeFrequency: 'monthly', priority: 0.75 },
    { url: `${siteUrl}/lien-he`, lastModified: now, changeFrequency: 'monthly', priority: 0.75 },
    { url: `${siteUrl}/tra-cuu-don`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 }
  ];

  try {
    const [{ products }, blogs] = await Promise.all([listProducts(), listBlogPosts()]);
    const productRoutes: MetadataRoute.Sitemap = products.map((p) => ({
      url: `${siteUrl}/san-pham/${p.id}`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.85
    }));
    const blogRoutes: MetadataRoute.Sitemap = blogs.map((b) => ({
      url: `${siteUrl}/blog/${b.id}`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.75
    }));
    return [...staticRoutes, ...productRoutes, ...blogRoutes];
  } catch {
    return staticRoutes;
  }
}
