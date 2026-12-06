import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { KineticHeadline, SpatialReveal } from '@/components/motion/MotionPrimitives';

export const metadata: Metadata = {
  title: 'Collections',
  description: 'Curated collections of original artworks and print editions from Bunk24.',
};

async function getCollections() {
  const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';
  try {
    const res = await fetch(`${apiBase}/collections`, { next: { revalidate: 3600 } });
    if (!res.ok) return [];
    const json = await res.json();
    return json.data || [];
  } catch { return []; }
}

export default async function CollectionsPage() {
  const collections = await getCollections();

  return (
    <div style={{ paddingTop: '72px' }}>
      <div className="container-gallery py-16 md:py-20">
        <div className="mb-16">
          <p className="section-label mb-3">Curated Works</p>
          <KineticHeadline>
            <h1 className="font-display text-5xl md:text-7xl font-light" style={{ letterSpacing: '-0.02em' }}>Collections</h1>
          </KineticHeadline>
        </div>

        {collections.length === 0 ? (
          <p className="font-mono text-sm" style={{ color: 'var(--fg-muted)' }}>No collections yet.</p>
        ) : (
          <div className="grid md:grid-cols-2 gap-10">
            {collections.map((col: any, idx: number) => (
              <SpatialReveal key={col.id} delay={idx * 0.08}>
                <Link
                  href={`/collections/${col.slug}`}
                  className="group block"
                  aria-label={`View ${col.title} collection`}
                >
                  <div className="relative overflow-hidden mb-5" style={{ aspectRatio: '16/9', border: '1px solid var(--border-subtle)' }}>
                    <Image
                      src={col.coverImageUrl || 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=1200&q=80'}
                      alt={`${col.title} collection cover`}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <h2 className="font-display text-3xl font-light mb-2">{col.title}</h2>
                  {col.description && (
                    <p className="text-sm line-clamp-2" style={{ color: 'var(--fg-muted)' }}>{col.description}</p>
                  )}
                  <p className="font-mono text-xs mt-3 uppercase tracking-widest" style={{ color: 'var(--fg-subtle)' }}>
                    {col._count?.artworks || 0} works
                  </p>
                </Link>
              </SpatialReveal>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
