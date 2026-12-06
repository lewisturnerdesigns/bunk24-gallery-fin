import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Artists' };

async function getArtists() {
  const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';
  try {
    const res = await fetch(`${apiBase}/artists`, { cache: 'no-store' });
    if (!res.ok) return [];
    const json = await res.json();
    return json.data || [];
  } catch { return []; }
}

export default async function AdminArtistsPage() {
  const artists = await getArtists();

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-display text-4xl font-light">Artists</h1>
      </div>

      <div style={{ border: '1px solid var(--border-default)' }}>
        {artists.map((artist: any, i: number) => (
          <div
            key={artist.id}
            className="flex items-center gap-4 p-4"
            style={{ borderBottom: i < artists.length - 1 ? '1px solid var(--border-subtle)' : 'none' }}
          >
            {artist.imageUrl && (
              <div className="relative w-12 h-12 flex-shrink-0 overflow-hidden rounded-full" style={{ border: '1px solid var(--border-subtle)' }}>
                <Image src={artist.imageUrl} alt={`Portrait of ${artist.name}`} fill sizes="48px" className="object-cover" />
              </div>
            )}
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <p className="font-medium text-sm">{artist.name}</p>
                {artist.isFeatured && <span className="badge badge--available">Featured</span>}
              </div>
              <p className="font-mono text-xs mt-0.5" style={{ color: 'var(--fg-muted)' }}>{artist._count?.artworks || 0} artworks</p>
            </div>
            <Link href={`/artists/${artist.slug}`} target="_blank" className="btn btn-ghost btn-sm text-xs font-mono">
              View Profile
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
