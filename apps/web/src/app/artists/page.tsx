import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { KineticHeadline, SpatialReveal } from '@/components/motion/MotionPrimitives';

export const metadata: Metadata = {
  title: 'Artists',
  description: 'The Bunk24 roster — TURNER and an international selection of contemporary painters, printmakers, and mixed media artists.',
};

async function getArtists() {
  const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';
  try {
    const res = await fetch(`${apiBase}/artists`, { next: { revalidate: 3600 } });
    if (!res.ok) return [];
    const json = await res.json();
    return json.data || [];
  } catch { return []; }
}

export default async function ArtistsPage() {
  const artists = await getArtists();
  const featured = artists.find((a: any) => a.slug === 'turner');
  const roster = artists.filter((a: any) => a.slug !== 'turner');

  return (
    <div style={{ paddingTop: '72px' }}>
      <div className="container-gallery py-16 md:py-20">
        <div className="mb-16">
          <p className="section-label mb-3">The Roster</p>
          <KineticHeadline>
            <h1 className="font-display text-5xl md:text-7xl font-light" style={{ letterSpacing: '-0.02em' }}>Artists</h1>
          </KineticHeadline>
        </div>

        {/* Featured: TURNER */}
        {featured && (
          <SpatialReveal className="mb-20">
            <section aria-labelledby="turner-heading">
            <p className="section-label mb-6" id="turner-label">Featured Artist</p>
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div className="relative overflow-hidden" style={{ aspectRatio: '4/5', border: '1px solid var(--border-subtle)' }}>
                <Image
                  src={featured.imageUrl || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80'}
                  alt={`Portrait of ${featured.name}`}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover"
                  priority
                />
              </div>
              <div>
                <h2 id="turner-heading" className="font-display text-6xl md:text-8xl font-light mb-6" style={{ letterSpacing: '-0.03em' }}>
                  {featured.name}
                </h2>
                <p className="text-base leading-relaxed mb-8" style={{ color: 'var(--fg-secondary)', maxWidth: '48ch' }}>
                  {featured.bio}
                </p>
                <Link href="/artists/turner" className="btn btn-primary btn-lg">
                  View Full Profile
                </Link>
              </div>
            </div>
            </section>
          </SpatialReveal>
        )}

        {/* Roster grid */}
        {roster.length > 0 && (
          <section aria-labelledby="roster-heading">
            <div className="hairline mb-12" />
            <h2 id="roster-heading" className="section-label mb-10">Roster Artists</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {roster.map((artist: any) => (
                <Link
                  key={artist.id}
                  href={`/artists/${artist.slug}`}
                  className="group"
                  aria-label={`View ${artist.name}'s profile`}
                >
                  <div
                    className="relative overflow-hidden mb-5"
                    style={{ aspectRatio: '4/5', border: '1px solid var(--border-subtle)' }}
                  >
                    <Image
                      src={artist.imageUrl || 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=600&q=80'}
                      alt={`Portrait of ${artist.name}`}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <h3 className="font-display text-2xl font-light">{artist.name}</h3>
                  {artist.bio && (
                    <p className="text-sm mt-2 line-clamp-2" style={{ color: 'var(--fg-muted)' }}>
                      {artist.bio}
                    </p>
                  )}
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
