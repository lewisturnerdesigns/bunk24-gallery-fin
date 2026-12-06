'use client';

import { ArtworkCard } from './ArtworkCard';
import { SpatialStaggerGrid, SpatialStaggerItem } from '@/components/motion/MotionPrimitives';

interface Artwork {
  id: string;
  slug: string;
  title: string;
  type: string;
  status: string;
  price: number | null;
  media: Array<{ url: string; alt: string }>;
  artist: { name: string };
  collection: { title: string } | null;
}

interface ArtworkGridProps {
  artworks: Artwork[];
  masonry?: boolean;
}

export function ArtworkGrid({ artworks, masonry = false }: ArtworkGridProps) {
  if (artworks.length === 0) {
    return (
      <div className="py-24 text-center">
        <p className="font-display text-2xl font-light" style={{ color: 'var(--fg-muted)' }}>
          No artworks found
        </p>
        <p className="font-mono text-xs mt-2 uppercase tracking-widest" style={{ color: 'var(--fg-subtle)' }}>
          Try adjusting your filters
        </p>
      </div>
    );
  }

  if (masonry) {
    return (
      <div className="masonry-grid">
        {artworks.map((artwork) => (
          <div key={artwork.id} className="masonry-grid__item scroll-reveal-css">
            <ArtworkCard
              slug={artwork.slug}
              title={artwork.title}
              artistName={artwork.artist.name}
              status={artwork.status}
              type={artwork.type}
              price={artwork.price}
              imageUrl={artwork.media[0]?.url || null}
              imageAlt={artwork.media[0]?.alt || artwork.title}
              collectionTitle={artwork.collection?.title}
            />
          </div>
        ))}
      </div>
    );
  }

  return (
    <SpatialStaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {artworks.map((artwork) => (
        <SpatialStaggerItem key={artwork.id} className="h-full">
          <ArtworkCard
            slug={artwork.slug}
            title={artwork.title}
            artistName={artwork.artist.name}
            status={artwork.status}
            type={artwork.type}
            price={artwork.price}
            imageUrl={artwork.media[0]?.url || null}
            imageAlt={artwork.media[0]?.alt || artwork.title}
            collectionTitle={artwork.collection?.title}
          />
        </SpatialStaggerItem>
      ))}
    </SpatialStaggerGrid>
  );
}
