import type { Metadata } from 'next';
import { AdminPrintsClient } from './AdminPrintsClient';

export const metadata: Metadata = { title: 'Print Editions' };

async function getPrints() {
  const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';
  try {
    const res = await fetch(`${apiBase}/artworks/admin/all?type=PRINT&limit=100`, { cache: 'no-store' });
    if (!res.ok) return [];
    const json = await res.json();
    return json.data || [];
  } catch { return []; }
}

export default async function AdminPrintsPage() {
  const prints = await getPrints();
  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-display text-4xl font-light">Print Editions</h1>
      </div>
      <AdminPrintsClient initialPrints={prints} />
    </div>
  );
}
