import type { Metadata } from 'next';
import { readdir } from 'node:fs/promises';
import path from 'node:path';
import { AdminOriginalsClient } from './AdminOriginalsClient';

export const metadata: Metadata = { title: 'Original Works' };

async function getArtists() {
  const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';
  try {
    const res = await fetch(`${apiBase}/artists`, { cache: 'no-store' });
    if (!res.ok) return [];
    const json = await res.json();
    return json.data || [];
  } catch { return []; }
}

async function getArtworkFiles() {
  const artistsDirectory = path.join(process.cwd(), 'public', 'artists');
  const files = [];
  for (const artistFolder of await readdir(artistsDirectory, { withFileTypes: true })) {
    if (!artistFolder.isDirectory()) continue;
    const artistDirectory = path.join(artistsDirectory, artistFolder.name);
    for (const file of await readdir(artistDirectory, { withFileTypes: true })) {
      if (!file.isFile() || !/\.(avif|gif|jpe?g|png|webp)$/i.test(file.name)) continue;
      const title = path.parse(file.name).name.replace(/[_-]+/g, ' ').trim();
      files.push({
        artistFolder: artistFolder.name,
        filename: file.name,
        title,
        url: `/artists/${encodeURIComponent(artistFolder.name)}/${encodeURIComponent(file.name)}`,
      });
    }
  }
  return files.sort((a, b) => a.artistFolder.localeCompare(b.artistFolder) || a.filename.localeCompare(b.filename));
}

export default async function AdminOriginalsPage() {
  const [artists, artworkFiles] = await Promise.all([getArtists(), getArtworkFiles()]);

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-display text-4xl font-light">Original Works</h1>
      </div>
      <AdminOriginalsClient initialOriginals={[]} artists={artists} artworkFiles={artworkFiles} />
    </div>
  );
}
