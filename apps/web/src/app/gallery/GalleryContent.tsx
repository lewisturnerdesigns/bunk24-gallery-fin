'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { motion } from 'motion/react';
import { artworksApi } from '@/lib/api';
import { ArtworkGrid } from '@/components/artwork/ArtworkGrid';
import { Filter, X } from 'lucide-react';
import { cn } from '@/lib/utils';

const TYPE_OPTIONS = [
  { value: '', label: 'All Works' },
  { value: 'ORIGINAL', label: 'Originals' },
  { value: 'PRINT', label: 'Prints' },
];

const STATUS_OPTIONS = [
  { value: '', label: 'All Status' },
  { value: 'AVAILABLE', label: 'Available' },
  { value: 'SOLD', label: 'Sold' },
];

export function GalleryContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const [artworks, setArtworks] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  const type = searchParams.get('type') || '';
  const status = searchParams.get('status') || '';
  const artistSlug = searchParams.get('artistSlug') || searchParams.get('artist') || '';

  const fetchArtworks = useCallback(async () => {
    setLoading(true);
    try {
      const result = await artworksApi.list({
        ...(type && { type }),
        ...(status && { status }),
        ...(artistSlug && { artistSlug }),
        page,
        limit: 24,
      });
      setArtworks(result.data || []);
      setTotal(result.total || 0);
    } catch (err) {
      console.error('Failed to load artworks:', err);
    } finally {
      setLoading(false);
    }
  }, [type, status, artistSlug, page]);

  useEffect(() => { fetchArtworks(); }, [fetchArtworks]);

  function updateFilter(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value); else params.delete(key);
    params.delete('page');
    router.push(`${pathname}?${params.toString()}`);
    setPage(1);
  }

  function clearFilters() {
    router.push(pathname);
    setPage(1);
  }

  const hasFilters = type || status || artistSlug;

  return (
    <div>
      {/* Modern Glass Filter Toolbar */}
      <div
        className="flex flex-wrap items-center gap-4 mb-10 p-3 sm:px-4 rounded-sm glass-panel"
        role="toolbar"
        aria-label="Gallery filters"
      >
        {/* Type segmented pill control */}
        <div className="flex items-center gap-1 p-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
          {TYPE_OPTIONS.map((o) => {
            const active = type === o.value;
            return (
              <button
                key={o.value || 'all'}
                type="button"
                onClick={() => updateFilter('type', o.value)}
                className={cn(
                  'relative px-3.5 py-1 rounded-full font-mono text-xs uppercase tracking-wider transition-colors',
                  active ? 'text-[var(--fg-inverse)]' : 'text-[var(--fg-muted)] hover:text-[var(--fg-primary)]'
                )}
              >
                {active && (
                  <motion.span
                    layoutId="gallery-type-pill"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    className="absolute inset-0 rounded-full"
                    style={{ backgroundColor: 'var(--fg-primary)' }}
                  />
                )}
                <span className="relative z-10">{o.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2" style={{ color: 'var(--fg-muted)' }}>
          <Filter size={14} />
          <select
            value={status}
            onChange={(e) => updateFilter('status', e.target.value)}
            aria-label="Filter by status"
            className="form-select text-sm"
            style={{ width: 'auto', padding: '0.45rem 0.9rem' }}
          >
            {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>

        {hasFilters && (
          <button onClick={clearFilters} className="btn btn-ghost btn-sm gap-1.5" style={{ color: 'var(--fg-muted)' }}>
            <X size={13} /> Clear filters
          </button>
        )}

        <span className="ml-auto font-mono text-xs px-2" style={{ color: 'var(--fg-muted)' }}>
          {loading ? 'Loading...' : `${total} work${total !== 1 ? 's' : ''}`}
        </span>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i}>
              <div className="skeleton" style={{ aspectRatio: '4/5', marginBottom: '1rem' }} />
              <div className="skeleton" style={{ height: '0.75rem', width: '50%', marginBottom: '0.5rem' }} />
              <div className="skeleton" style={{ height: '1.25rem', width: '75%' }} />
            </div>
          ))}
        </div>
      ) : (
        <ArtworkGrid artworks={artworks} />
      )}

      {/* Pagination */}
      {total > 24 && (
        <div className="flex justify-center gap-4 mt-16">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="btn btn-secondary btn-md"
          >
            Previous
          </button>
          <span className="font-mono text-sm self-center" style={{ color: 'var(--fg-muted)' }}>
            Page {page} of {Math.ceil(total / 24)}
          </span>
          <button
            onClick={() => setPage(p => p + 1)}
            disabled={page >= Math.ceil(total / 24)}
            className="btn btn-secondary btn-md"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
