'use client';

import Link from 'next/link';
import Image from 'next/image';
import { InteractiveSpotlight } from '@/components/motion/MotionPrimitives';
import { cn, getStatusClass, getStatusLabel } from '@/lib/utils';
import { formatPriceDollars } from '@/lib/api';

interface ArtworkCardProps {
  slug: string;
  title: string;
  artistName: string;
  status: string;
  type: string;
  price: number | null;
  imageUrl: string | null;
  imageAlt: string;
  collectionTitle?: string | null;
}

export function ArtworkCard({
  slug,
  title,
  artistName,
  status,
  type,
  price,
  imageUrl,
  imageAlt,
  collectionTitle,
}: ArtworkCardProps) {
  const imgSrc = imageUrl || '/artists/turner/Abstract.png';

  return (
    <Link
      href={`/artwork/${slug}`}
      className="artwork-card block h-full"
      tabIndex={0}
      aria-label={`${title} by ${artistName} — ${getStatusLabel(status)}`}
    >
      <InteractiveSpotlight className="h-full flex flex-col">
        <div className="artwork-card__image" style={{ aspectRatio: '4/5' }}>
          <Image
            src={imgSrc}
            alt={imageAlt || `${title} by ${artistName}`}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover"
            priority={false}
          />
          {/* Type tag */}
          <div className="absolute top-3 left-3 z-10">
            <span
              className="font-mono text-[10px] uppercase tracking-widest px-2.5 py-1 rounded-full backdrop-blur-md"
              style={{
                background: 'var(--surface-glass)',
                color: 'var(--fg-primary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              {type === 'PRINT' ? 'Print' : 'Original'}
            </span>
          </div>
          {/* Status badge (only if not available) */}
          {status !== 'AVAILABLE' && (
            <div className="absolute top-3 right-3 z-10">
              <span className={cn('badge backdrop-blur-md', getStatusClass(status))}>
                {getStatusLabel(status)}
              </span>
            </div>
          )}
        </div>

        <div className="p-5 flex-1 flex flex-col justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest mb-1.5" style={{ color: 'var(--fg-muted)' }}>
              {artistName}
            </p>
            <h3 className="font-display text-xl font-light leading-snug">{title}</h3>
            {collectionTitle && (
              <p className="font-mono text-xs mt-1.5" style={{ color: 'var(--fg-subtle)' }}>
                {collectionTitle}
              </p>
            )}
          </div>
          <div className="flex items-center justify-between gap-2 mt-4 pt-3 border-t border-[var(--border-subtle)]">
            {price ? (
              <span className="price">{formatPriceDollars(price)}</span>
            ) : (
              <span className="font-mono text-xs" style={{ color: 'var(--fg-muted)' }}>Inquire for price</span>
            )}
            {status === 'AVAILABLE' && (
              <span className="badge badge--available">Available</span>
            )}
          </div>
        </div>
      </InteractiveSpotlight>
    </Link>
  );
}
