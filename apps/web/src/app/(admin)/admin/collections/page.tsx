import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Collections' };

async function getCollections() {
  const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';
  try {
    const res = await fetch(`${apiBase}/collections`, { cache: 'no-store' });
    if (!res.ok) return [];
    const json = await res.json();
    return json.data || [];
  } catch { return []; }
}

export default async function AdminCollectionsPage() {
  const collections = await getCollections();

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-display text-4xl font-light">Collections</h1>
      </div>

      {collections.length === 0 ? (
        <p className="font-mono text-sm" style={{ color: 'var(--fg-muted)' }}>No collections yet.</p>
      ) : (
        <div style={{ border: '1px solid var(--border-default)' }}>
          {collections.map((col: any, i: number) => (
            <div
              key={col.id}
              className="flex items-center justify-between p-4"
              style={{ borderBottom: i < collections.length - 1 ? '1px solid var(--border-subtle)' : 'none' }}
            >
              <div>
                <p className="font-medium text-sm">{col.title}</p>
                <p className="font-mono text-xs mt-0.5" style={{ color: 'var(--fg-muted)' }}>
                  {col._count?.artworks || 0} artworks
                </p>
              </div>
              <Link href={`/collections/${col.slug}`} target="_blank" className="btn btn-ghost btn-sm text-xs font-mono">
                View
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
