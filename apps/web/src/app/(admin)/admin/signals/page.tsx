import type { Metadata } from 'next';
import { AdminSignalsClient } from './AdminSignalsClient';

export const metadata: Metadata = { title: 'Signals' };

async function getSignals() {
  const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';
  try {
    const res = await fetch(`${apiBase}/signals/admin?limit=100`, { cache: 'no-store' });
    if (!res.ok) return [];
    const json = await res.json();
    return json.data || [];
  } catch { return []; }
}

export default async function AdminSignalsPage() {
  const signals = await getSignals();
  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="font-display text-4xl font-light mb-2">Customer Signals</h1>
        <p className="text-sm" style={{ color: 'var(--fg-muted)' }}>
          Approve signals to show them publicly on artwork pages. Only approved signals are displayed.
        </p>
      </div>
      <AdminSignalsClient initialSignals={signals} />
    </div>
  );
}
