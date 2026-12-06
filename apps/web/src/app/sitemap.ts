import type { MetadataRoute } from 'next';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://bunk24.com';
const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

export const dynamic = 'force-dynamic';

type CatalogResponse<T> = { data?: T[]; items?: T[] };
type SlugItem = { slug: string; updatedAt?: string };

async function catalog<T extends SlugItem>(path: string): Promise<T[]> {
  try {
    const response = await fetch(`${apiUrl}${path}`, { next: { revalidate: 3600 } });
    if (!response.ok) return [];
    const result = (await response.json()) as CatalogResponse<T>;
    return result.data ?? result.items ?? [];
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [artworks, artists, collections] = await Promise.all([
    catalog<SlugItem>('/artworks?limit=1000'),
    catalog<SlugItem>('/artists'),
    catalog<SlugItem>('/collections'),
  ]);
  const fixedRoutes = ['', '/gallery', '/artists', '/collections', '/about', '/contact'];

  return [
    ...fixedRoutes.map((route) => ({
      url: new URL(route, siteUrl).toString(),
      changeFrequency: route === '' ? 'weekly' as const : 'monthly' as const,
      priority: route === '' ? 1 : 0.7,
    })),
    ...artworks.map((item) => ({
      url: new URL(`/artwork/${encodeURIComponent(item.slug)}`, siteUrl).toString(),
      lastModified: item.updatedAt ? new Date(item.updatedAt) : undefined,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),
    ...artists.map((item) => ({
      url: new URL(`/artists/${encodeURIComponent(item.slug)}`, siteUrl).toString(),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
    ...collections.map((item) => ({
      url: new URL(`/collections/${encodeURIComponent(item.slug)}`, siteUrl).toString(),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
  ];
}
