import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Dashboard' };

async function getDashboardStats() {
  const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';
  try {
    const [artworksRes, ordersRes, inquiriesRes, signalsRes] = await Promise.allSettled([
      fetch(`${apiBase}/artworks/admin/all?limit=1`, { cache: 'no-store', credentials: 'include' }),
      fetch(`${apiBase}/orders/admin?limit=1`, { cache: 'no-store', credentials: 'include' }),
      fetch(`${apiBase}/inquiries/admin?limit=1`, { cache: 'no-store', credentials: 'include' }),
      fetch(`${apiBase}/signals/admin?limit=1`, { cache: 'no-store', credentials: 'include' }),
    ]);

    const artworkTotal = artworksRes.status === 'fulfilled' && artworksRes.value.ok
      ? (await artworksRes.value.json()).total : '—';
    const orderTotal = ordersRes.status === 'fulfilled' && ordersRes.value.ok
      ? (await ordersRes.value.json()).total : '—';
    const inquiryTotal = inquiriesRes.status === 'fulfilled' && inquiriesRes.value.ok
      ? (await inquiriesRes.value.json()).total : '—';
    const signalTotal = signalsRes.status === 'fulfilled' && signalsRes.value.ok
      ? (await signalsRes.value.json()).total : '—';

    return { artworkTotal, orderTotal, inquiryTotal, signalTotal };
  } catch {
    return { artworkTotal: '—', orderTotal: '—', inquiryTotal: '—', signalTotal: '—' };
  }
}

export default async function AdminDashboard() {
  const stats = await getDashboardStats();
  const checkoutMode = process.env.CHECKOUT_MODE || 'simulated';

  const CARDS = [
    { label: 'Total Artworks', value: stats.artworkTotal, href: '/admin/originals' },
    { label: 'Orders', value: stats.orderTotal, href: '/admin/orders' },
    { label: 'Inquiries', value: stats.inquiryTotal, href: '/admin/inquiries' },
    { label: 'Signals', value: stats.signalTotal, href: '/admin/signals' },
  ];

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="font-display text-4xl font-light mb-2">Dashboard</h1>
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>Checkout Mode:</span>
          <span className={`badge ${checkoutMode === 'simulated' ? 'badge--simulated' : checkoutMode === 'live_test' ? 'badge--reserved' : 'badge--available'}`}>
            {checkoutMode.toUpperCase()}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
        {CARDS.map(({ label, value, href }) => (
          <a
            key={label}
            href={href}
            className="p-6 block transition-shadow hover:shadow-md"
            style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-default)' }}
          >
            <p className="font-mono text-xs uppercase tracking-widest mb-2" style={{ color: 'var(--fg-muted)' }}>{label}</p>
            <p className="font-display text-5xl font-light">{value}</p>
          </a>
        ))}
      </div>

      <div className="p-6" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-default)' }}>
        <h2 className="font-mono text-xs uppercase tracking-widest mb-4" style={{ color: 'var(--fg-muted)' }}>Quick Actions</h2>
        <div className="flex flex-wrap gap-3">
          <a href="/admin/originals" className="btn btn-secondary btn-sm">Manage Originals</a>
          <a href="/admin/prints" className="btn btn-secondary btn-sm">Manage Prints</a>
          <a href="/admin/signals" className="btn btn-secondary btn-sm">Review Signals</a>
          <a href="/admin/inquiries" className="btn btn-secondary btn-sm">View Inquiries</a>
        </div>
      </div>
    </div>
  );
}
