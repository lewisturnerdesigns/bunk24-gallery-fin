'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { artworksApi } from '@/lib/api';

type Artist = { id: string; slug: string; name: string };
type ArtworkFile = {
  artistFolder: string;
  filename: string;
  title: string;
  url: string;
};
type Artwork = {
  id: string;
  slug: string;
  title: string;
  status: string;
  artist?: Artist;
  media?: { url: string; alt: string }[];
};

export function AdminOriginalsClient({
  initialOriginals,
  artists,
  artworkFiles,
}: {
  initialOriginals: Artwork[];
  artists: Artist[];
  artworkFiles: ArtworkFile[];
}) {
  const [originals, setOriginals] = useState(initialOriginals);
  const [importing, setImporting] = useState<string | null>(null);

  useEffect(() => {
    artworksApi.listAdmin({ type: 'ORIGINAL', limit: 100 })
      .then((result) => setOriginals(result.data || []))
      .catch((error: unknown) => {
        toast.error('Could not load original artworks', {
          description: error instanceof Error ? error.message : 'Please refresh the page.',
        });
      });
  }, []);

  async function importArtwork(file: ArtworkFile, artist: Artist) {
    setImporting(file.url);
    try {
      const slugBase = `${artist.slug}-${file.title}`
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      const result = await artworksApi.create({
        slug: slugBase,
        title: file.title,
        type: 'ORIGINAL',
        artistId: artist.id,
        mediaUrls: [file.url],
      });
      setOriginals((current) => [...current, result.data]);
      toast.success(`Added ${file.title} to originals`);
    } catch (error) {
      toast.error('Could not add artwork', {
        description: error instanceof Error ? error.message : 'Please try again.',
      });
    } finally {
      setImporting(null);
    }
  }

  const importedUrls = new Set(originals.flatMap((original) => original.media?.map((media) => media.url) || []));

  return (
    <div className="space-y-12">
      <section>
        <h2 className="font-display text-2xl font-light mb-5">Artwork files</h2>
        <p className="text-sm mb-6" style={{ color: 'var(--fg-muted)' }}>
          Original artwork is read from <code>public/artists/&lt;artist slug&gt;</code>. Add each file here to publish it. Print editions are managed separately in Printify.
        </p>
        {artworkFiles.length === 0 ? (
          <p className="font-mono text-sm" style={{ color: 'var(--fg-muted)' }}>
            No image files found in public/artists.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {artworkFiles.map((file) => {
              const normalizedFolder = file.artistFolder
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-|-$/g, '');
              const artist = artists.find((candidate) =>
                candidate.slug === normalizedFolder ||
                candidate.name.toLowerCase() === file.artistFolder.toLowerCase(),
              );
              const imported = importedUrls.has(file.url);
              return (
                <article key={file.url} className="flex gap-4 p-4" style={{ border: '1px solid var(--border-default)' }}>
                  <div className="relative w-20 h-24 flex-shrink-0 overflow-hidden" style={{ border: '1px solid var(--border-subtle)' }}>
                    <Image src={file.url} alt={file.title} fill sizes="80px" className="object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-sm truncate">{file.title}</p>
                    <p className="font-mono text-xs mt-1 mb-4" style={{ color: 'var(--fg-muted)' }}>
                      {artist?.name || file.artistFolder}
                    </p>
                    {imported ? (
                      <span className="badge badge--available">Added</span>
                    ) : artist ? (
                      <button
                        type="button"
                        onClick={() => importArtwork(file, artist)}
                        disabled={importing !== null}
                        className="btn btn-secondary btn-sm text-xs"
                      >
                        {importing === file.url ? 'Adding...' : 'Add original'}
                      </button>
                    ) : (
                      <span className="font-mono text-xs" style={{ color: 'var(--status-reserved)' }}>
                        Create artist “{file.artistFolder}” first
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section>
        <h2 className="font-display text-2xl font-light mb-5">Published originals</h2>
        {originals.length === 0 ? (
          <p className="font-mono text-sm" style={{ color: 'var(--fg-muted)' }}>No original artworks have been added yet.</p>
        ) : (
          <div style={{ border: '1px solid var(--border-default)' }}>
            {originals.map((artwork, index) => (
              <div
                key={artwork.id}
                className="flex items-center gap-4 p-4"
                style={{ borderBottom: index < originals.length - 1 ? '1px solid var(--border-subtle)' : 'none' }}
              >
                {artwork.media?.[0] && (
                  <div className="relative w-14 h-16 flex-shrink-0 overflow-hidden" style={{ border: '1px solid var(--border-subtle)' }}>
                    <Image src={artwork.media[0].url} alt={artwork.media[0].alt || artwork.title} fill sizes="56px" className="object-cover" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{artwork.title}</p>
                  <p className="font-mono text-xs mt-0.5" style={{ color: 'var(--fg-muted)' }}>
                    {artwork.artist?.name}
                  </p>
                </div>
                <span className={`badge badge--${artwork.status.toLowerCase() === 'available' ? 'available' : artwork.status.toLowerCase() === 'sold' ? 'sold' : 'reserved'}`}>
                  {artwork.status}
                </span>
                <Link href={`/artwork/${artwork.slug}`} target="_blank" className="btn btn-ghost btn-sm text-xs font-mono">
                  View
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
