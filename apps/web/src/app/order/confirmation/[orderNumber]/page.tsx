import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { CheckCircle, AlertTriangle, Package } from 'lucide-react';
import { formatPriceDollars } from '@/lib/api';

interface PageProps {
  params: Promise<{ orderNumber: string }>;
}

export const metadata: Metadata = {
  title: 'Order Confirmation',
  robots: { index: false, follow: false },
};

async function getOrder(orderNumber: string) {
  const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';
  try {
    const res = await fetch(`${apiBase}/orders/confirmation/${orderNumber}`, { cache: 'no-store' });
    if (!res.ok) return null;
    const json = await res.json();
    return json.data;
  } catch { return null; }
}

export default async function OrderConfirmationPage({ params }: PageProps) {
  const { orderNumber } = await params;
  const order = await getOrder(orderNumber);
  if (!order) notFound();

  const isSimulated = order.checkoutMode === 'simulated';
  const shipping = order.shippingAddress as any;

  return (
    <div style={{ paddingTop: '72px' }}>
      <div className="container-narrow py-16">
        {/* Status header */}
        <div className="text-center mb-12">
          <div
            className="w-16 h-16 rounded-full mx-auto mb-6 flex items-center justify-center"
            style={{ background: isSimulated ? 'var(--status-simulated-bg)' : 'var(--status-available-bg)' }}
          >
            {isSimulated
              ? <AlertTriangle size={28} style={{ color: 'var(--status-simulated)' }} />
              : <CheckCircle size={28} style={{ color: 'var(--status-available)' }} />}
          </div>

          <h1 className="font-display text-4xl md:text-5xl font-light mb-4" style={{ letterSpacing: '-0.02em' }}>
            {isSimulated ? 'Preview Order Received' : 'Order Confirmed'}
          </h1>

          <p className="font-mono text-xs uppercase tracking-widest mb-2" style={{ color: 'var(--fg-muted)' }}>
            Order #{order.orderNumber}
          </p>

          {isSimulated && (
            <div
              className="inline-flex items-center gap-2 px-4 py-2 mt-4"
              style={{ background: 'var(--status-simulated-bg)', border: '1px solid var(--status-simulated)', borderRadius: '2px' }}
            >
              <AlertTriangle size={14} style={{ color: 'var(--status-simulated)' }} />
              <span className="font-mono text-xs" style={{ color: 'var(--status-simulated)', letterSpacing: '0.06em' }}>
                SIMULATED ORDER — No payment collected — Pre-launch preview only
              </span>
            </div>
          )}
        </div>

        {/* Order details */}
        <div className="space-y-8">
          {/* Items */}
          <div style={{ border: '1px solid var(--border-default)' }}>
            <div className="p-5" style={{ borderBottom: '1px solid var(--border-default)' }}>
              <h2 className="font-mono text-xs uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>Items</h2>
            </div>
            <ul>
              {order.items?.map((item: any, i: number) => (
                <li
                  key={item.id}
                  className="p-5 flex gap-4"
                  style={{ borderBottom: i < order.items.length - 1 ? '1px solid var(--border-subtle)' : 'none' }}
                >
                  <div className="relative w-16 h-20 flex-shrink-0 overflow-hidden" style={{ border: '1px solid var(--border-subtle)' }}>
                    <Image
                      src={item.artwork?.media?.[0]?.url || 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=200&q=70'}
                      alt={item.artwork?.title || 'Artwork'}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1">
                    <p className="font-mono text-xs uppercase tracking-widest mb-1" style={{ color: 'var(--fg-muted)' }}>
                      {item.artwork?.artist?.name}
                    </p>
                    <p className="font-display text-lg font-light">{item.artwork?.title}</p>
                    {item.variantTitle && (
                      <p className="font-mono text-xs mt-0.5" style={{ color: 'var(--fg-muted)' }}>{item.variantTitle}</p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="price">{formatPriceDollars(item.priceCents / 100)}</p>
                    <p className="font-mono text-xs mt-1" style={{ color: 'var(--fg-muted)' }}>Qty: {item.quantity}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Summary + Shipping grid */}
          <div className="grid sm:grid-cols-2 gap-6">
            {/* Financial summary */}
            <div style={{ border: '1px solid var(--border-default)' }}>
              <div className="p-5" style={{ borderBottom: '1px solid var(--border-default)' }}>
                <h2 className="font-mono text-xs uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>Payment Summary</h2>
              </div>
              <div className="p-5 space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm" style={{ color: 'var(--fg-muted)' }}>Subtotal</span>
                  <span className="price text-sm">{formatPriceDollars(order.subtotalCents / 100)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm" style={{ color: 'var(--fg-muted)' }}>Shipping</span>
                  <span className="price text-sm">{formatPriceDollars(order.shippingCents / 100)}</span>
                </div>
                <div className="hairline" />
                <div className="flex justify-between items-baseline">
                  <span className="font-medium">Total</span>
                  <span className="price price--large">{formatPriceDollars(order.totalCents / 100)}</span>
                </div>
                {isSimulated && (
                  <p className="font-mono text-xs pt-2" style={{ color: 'var(--status-simulated)' }}>
                    No charge was made. This is a pre-launch preview order.
                  </p>
                )}
              </div>
            </div>

            {/* Shipping address */}
            <div style={{ border: '1px solid var(--border-default)' }}>
              <div className="p-5" style={{ borderBottom: '1px solid var(--border-default)' }}>
                <h2 className="font-mono text-xs uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>Shipping To</h2>
              </div>
              <div className="p-5">
                <p className="text-sm" style={{ lineHeight: 1.8 }}>
                  <strong>{shipping?.fullName}</strong><br />
                  {shipping?.line1}{shipping?.line2 ? `, ${shipping.line2}` : ''}<br />
                  {shipping?.city}, {shipping?.state} {shipping?.postalCode}<br />
                  {shipping?.country}
                </p>
                <p className="font-mono text-xs mt-3" style={{ color: 'var(--fg-muted)' }}>
                  {order.customerEmail}
                </p>
              </div>
            </div>
          </div>

          {/* What's next */}
          <div className="p-6" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-subtle)' }}>
            <div className="flex items-center gap-2 mb-3">
              <Package size={16} style={{ color: 'var(--fg-muted)' }} />
              <h2 className="font-mono text-xs uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>What Happens Next</h2>
            </div>
            {isSimulated ? (
              <p className="text-sm" style={{ color: 'var(--fg-secondary)', lineHeight: 1.7 }}>
                This is a pre-launch preview order. No artwork will be shipped and no payment has been collected.
                We'll notify you at <strong>{order.customerEmail}</strong> when the gallery officially launches.
              </p>
            ) : (
              <p className="text-sm" style={{ color: 'var(--fg-secondary)', lineHeight: 1.7 }}>
                Your order has been confirmed. We'll send a shipping confirmation to
                <strong> {order.customerEmail}</strong> once your artwork is on its way.
              </p>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4 mt-12">
          <Link href="/gallery" className="btn btn-primary btn-lg flex-1">
            Continue Browsing
          </Link>
          <Link href="/contact" className="btn btn-secondary btn-lg flex-1">
            Contact the Gallery
          </Link>
        </div>
      </div>
    </div>
  );
}
