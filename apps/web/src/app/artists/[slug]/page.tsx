import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { ArtworkGrid } from '@/components/artwork/ArtworkGrid';
import { ExternalLink, Instagram } from 'lucide-react';

interface PageProps {
  params: Promise<{ slug: string }>;
}

async function getArtist(slug: string) {
  const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';
  try {
    const res = await fetch(`${apiBase}/artists/${slug}`, { next: { revalidate: 3600 } });
    if (!res.ok) return null;
    const json = await res.json();
    return json.data;
  } catch { return null; }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const artist = await getArtist(slug);
  if (!artist) return { title: 'Artist Not Found' };
  return {
    title: artist.name,
    description: artist.bio ? `${artist.bio.slice(0, 155)}...` : `Works by ${artist.name} at Bunk24`,
    openGraph: {
      title: `${artist.name} | Bunk24`,
      images: artist.imageUrl ? [{ url: artist.imageUrl, alt: `Portrait of ${artist.name}` }] : [],
    },
  };
}

export default async function ArtistPage({ params }: PageProps) {
  const { slug } = await params;
  const artist = await getArtist(slug);
  if (!artist) notFound();

  const isTurner = slug === 'turner';

  // JSON-LD
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: artist.name,
    description: artist.bio || undefined,
    image: artist.imageUrl || undefined,
    url: `https://bunk24.com/artists/${slug}`,
    sameAs: [
      artist.website,
      artist.instagram ? `https://instagram.com/${artist.instagram.replace('@', '')}` : undefined,
    ].filter(Boolean),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div style={{ paddingTop: '72px' }}>
        {/* Hero */}
        <section className="py-20" aria-labelledby={`artist-${artist.id}-heading`}>
          <div className="container-gallery">
            <div className="grid md:grid-cols-2 gap-16 items-start">
              <div className="relative overflow-hidden" style={{ aspectRatio: '4/5', border: '1px solid var(--border-subtle)' }}>
                <Image
                  src={artist.imageUrl || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80'}
                  alt={`Portrait of ${artist.name}`}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover"
                  priority
                />
              </div>
              <div className="pt-4">
                {isTurner && (
                  <p className="section-label mb-4">Featured Artist</p>
                )}
                <h1 id={`artist-${artist.id}-heading`}
                  className="font-display font-light mb-8"
                  style={{ fontSize: 'clamp(3rem, 7vw, 6rem)', letterSpacing: '-0.03em', lineHeight: 0.95 }}
                >
                  {artist.name}
                </h1>
                {artist.bio && (
                  <p className="text-base leading-relaxed mb-8" style={{ color: 'var(--fg-secondary)', maxWidth: '48ch' }}>
                    {artist.bio}
                  </p>
                )}
                <div className="flex flex-wrap gap-3">
                  {artist.website && (
                    <a href={artist.website} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
                      <ExternalLink size={14} /> Website
                    </a>
                  )}
                  {artist.instagram && (
                    <a
                      href={`https://instagram.com/${artist.instagram.replace('@', '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-secondary btn-sm"
                    >
                      <Instagram size={14} /> {artist.instagram}
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Works */}
        <section aria-labelledby="artist-works-heading" className="pb-24">
          <div className="container-gallery">
            <div className="hairline mb-12" />
            <div className="flex items-baseline justify-between mb-10">
              <h2 id="artist-works-heading" className="section-heading">Works</h2>
              <Link href={`/gallery?artistSlug=${slug}`} className="btn btn-secondary btn-sm">View all</Link>
            </div>
            {artist.artworks?.length > 0 ? (
              <ArtworkGrid artworks={artist.artworks} />
            ) : (
              <p className="font-mono text-sm" style={{ color: 'var(--fg-muted)' }}>No works currently available.</p>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
