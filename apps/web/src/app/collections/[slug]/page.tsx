import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import { ArtworkGrid } from '@/components/artwork/ArtworkGrid';
import { KineticHeadline, SpatialReveal } from '@/components/motion/MotionPrimitives';

interface PageProps {
  params: Promise<{ slug: string }>;
}

async function getCollection(slug: string) {
  const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';
  try {
    const res = await fetch(`${apiBase}/collections/${slug}`, { next: { revalidate: 3600 } });
    if (!res.ok) return null;
    const json = await res.json();
    return json.data;
  } catch { return null; }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const col = await getCollection(slug);
  if (!col) return { title: 'Collection Not Found' };
  return {
    title: col.title,
    description: col.description || `${col.title} collection at Bunk24`,
  };
}

export default async function CollectionPage({ params }: PageProps) {
  const { slug } = await params;
  const collection = await getCollection(slug);
  if (!collection) notFound();

  return (
    <div style={{ paddingTop: '72px' }}>
      {/* Header */}
      {collection.coverImageUrl && (
        <div className="relative overflow-hidden" style={{ height: '42vh', minHeight: '320px' }}>
          <Image
            src={collection.coverImageUrl}
            alt={`${collection.title} collection cover`}
            fill
            sizes="100vw"
            className="object-cover"
            style={{ filter: 'brightness(0.58)' }}
            priority
          />
          <div
            className="absolute inset-0"
            style={{ background: 'linear-gradient(to top, rgba(13,13,15,0.82) 0%, transparent 65%)' }}
          />
          <div className="absolute inset-0 flex flex-col justify-end">
            <div className="container-gallery pb-10 md:pb-12">
              <p className="section-label mb-2" style={{ color: 'rgba(248,247,244,0.68)' }}>Collection</p>
              <KineticHeadline>
                <h1 className="font-display text-5xl md:text-7xl font-light" style={{ color: '#F8F7F4', letterSpacing: '-0.02em' }}>
                  {collection.title}
                </h1>
              </KineticHeadline>
            </div>
          </div>
        </div>
      )}

      <div className="container-gallery py-16 md:py-20">
        {!collection.coverImageUrl && (
          <SpatialReveal>
            <p className="section-label mb-3">Collection</p>
            <h1 className="font-display text-5xl md:text-7xl font-light mb-8" style={{ letterSpacing: '-0.02em' }}>
              {collection.title}
            </h1>
          </SpatialReveal>
        )}

        {collection.description && (
          <SpatialReveal>
            <p className="text-base leading-relaxed mb-12" style={{ color: 'var(--fg-secondary)', maxWidth: '60ch' }}>
              {collection.description}
            </p>
          </SpatialReveal>
        )}

        <div className="hairline mb-12" />

        <ArtworkGrid artworks={collection.artworks || []} />
      </div>
    </div>
  );
}
