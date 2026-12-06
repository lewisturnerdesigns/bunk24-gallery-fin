import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { ArtworkDetailClient } from './ArtworkDetailClient';

interface PageProps {
  params: Promise<{ slug: string }>;
}

async function getArtwork(slug: string) {
  const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';
  try {
    const res = await fetch(`${apiBase}/artworks/${slug}`, { next: { revalidate: 1800 } });
    if (!res.ok) return null;
    const json = await res.json();
    return json.data;
  } catch { return null; }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const artwork = await getArtwork(slug);
  if (!artwork) return { title: 'Artwork Not Found' };
  return {
    title: artwork.title,
    description: artwork.description
      ? `${artwork.description.slice(0, 155)}...`
      : `${artwork.title} by ${artwork.artist?.name} — ${artwork.type === 'ORIGINAL' ? 'Original artwork' : 'Print edition'} at Bunk24`,
    openGraph: {
      title: `${artwork.title} by ${artwork.artist?.name} | Bunk24`,
      images: artwork.media?.[0] ? [{ url: artwork.media[0].url, alt: artwork.media[0].alt }] : [],
    },
  };
}

export default async function ArtworkPage({ params }: PageProps) {
  const { slug } = await params;
  const artwork = await getArtwork(slug);
  if (!artwork) notFound();

  const isOriginal = artwork.type === 'ORIGINAL';
  const isAvailable = artwork.status === 'AVAILABLE';

  // JSON-LD
  const jsonLd = isOriginal
    ? {
        '@context': 'https://schema.org',
        '@type': 'VisualArtwork',
        name: artwork.title,
        creator: { '@type': 'Person', name: artwork.artist?.name },
        description: artwork.description || undefined,
        image: artwork.media?.[0]?.url,
        dateCreated: artwork.year ? String(artwork.year) : undefined,
        medium: artwork.medium || undefined,
        artMedium: artwork.medium || undefined,
        width: artwork.dimensions || undefined,
        offers: isAvailable && artwork.price ? {
          '@type': 'Offer',
          price: artwork.price,
          priceCurrency: 'USD',
          availability: 'https://schema.org/InStock',
        } : undefined,
      }
    : {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: artwork.title,
        description: artwork.description || undefined,
        image: artwork.media?.[0]?.url,
        brand: { '@type': 'Brand', name: 'Bunk24' },
        offers: artwork.variants?.map((v: any) => ({
          '@type': 'Offer',
          name: v.title,
          price: v.price,
          priceCurrency: 'USD',
          availability: v.available ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
        })) || [],
      };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div style={{ paddingTop: '72px' }}>
        <ArtworkDetailClient artwork={artwork} />
      </div>
    </>
  );
}
