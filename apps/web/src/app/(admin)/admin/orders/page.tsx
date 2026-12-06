import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Orders' };

async function getOrders() {
  const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';
  try {
    const res = await fetch(`${apiBase}/orders/admin`, { cache: 'no-store' });
    if (!res.ok) return [];
    const json = await res.json();
    return json.data || [];
  } catch { return []; }
}

function formatDate(str: string) {
  return new Date(str).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export default async function AdminOrdersPage() {
  const orders = await getOrders();
  const checkoutMode = process.env.CHECKOUT_MODE || 'simulated';

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-4xl font-light">Orders</h1>
          <div className="flex items-center gap-2 mt-2">
            <span className="font-mono text-xs" style={{ color: 'var(--fg-muted)' }}>Current mode:</span>
            <span className={`badge ${ checkoutMode === 'simulated' ? 'badge--simulated' : checkoutMode === 'live_test' ? 'badge--reserved' : 'badge--available' }`}>
              {checkoutMode.toUpperCase()}
            </span>
          </div>
        </div>
      </div>

      {orders.length === 0 ? (
        <p className="font-mono text-sm" style={{ color: 'var(--fg-muted)' }}>No orders yet.</p>
      ) : (
        <div style={{ border: '1px solid var(--border-default)' }}>
          <table className="w-full" role="table">
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-default)', background: 'var(--bg-secondary)' }}>
                {['Order #', 'Customer', 'Status', 'Mode', 'Total', 'Date'].map((h) => (
                  <th key={h} className="text-left p-4 font-mono text-xs uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {orders.map((order: any, i: number) => (
                <tr key={order.id} style={{ borderBottom: i < orders.length - 1 ? '1px solid var(--border-subtle)' : 'none' }}>
                  <td className="p-4 font-mono text-xs">{order.orderNumber}</td>
                  <td className="p-4 text-sm">{order.customerEmail}</td>
                  <td className="p-4">
                    <span className={`badge ${ order.status === 'SIMULATED_HOLD' ? 'badge--simulated' : order.status === 'PAID' ? 'badge--available' : order.status === 'CANCELLED' ? 'badge--sold' : 'badge--reserved' }`}>
                      {order.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="p-4 font-mono text-xs uppercase" style={{ color: 'var(--fg-muted)' }}>{order.checkoutMode}</td>
                  <td className="p-4 font-mono text-sm">${(order.totalCents / 100).toFixed(2)}</td>
                  <td className="p-4 font-mono text-xs" style={{ color: 'var(--fg-muted)' }}>{formatDate(order.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
