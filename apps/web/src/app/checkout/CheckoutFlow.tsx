'use client';

import { useState } from 'react';
import { useCart } from '@/components/providers/CartProvider';
import { checkoutApi, formatPriceDollars } from '@/lib/api';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { ChevronRight, Lock, ShoppingBag, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

type Step = 'cart' | 'shipping' | 'review' | 'placing';

interface ShippingForm {
  fullName: string;
  email: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone: string;
}

const EMPTY_SHIPPING: ShippingForm = {
  fullName: '', email: '', line1: '', line2: '',
  city: '', state: '', postalCode: '', country: 'US', phone: '',
};

const STEPS = [
  { key: 'cart' as Step, label: 'Cart' },
  { key: 'shipping' as Step, label: 'Shipping' },
  { key: 'review' as Step, label: 'Review' },
];

function STEP_INDEX(s: Step) {
  return { cart: 0, shipping: 1, review: 2, placing: 2 }[s];
}

export function CheckoutFlow() {
  const { items, subtotal, clearCart } = useCart();
  const router = useRouter();
  const [step, setStep] = useState<Step>('cart');
  const [shipping, setShipping] = useState<ShippingForm>(EMPTY_SHIPPING);
  const [placing, setPlacing] = useState(false);

  const checkoutMode = process.env.NEXT_PUBLIC_CHECKOUT_MODE || 'simulated';
  const isSimulated = checkoutMode === 'simulated';
  const SHIPPING_COST = subtotal > 0 ? 15 : 0;
  const total = subtotal + SHIPPING_COST;

  async function handlePlaceOrder() {
    setPlacing(true);
    setStep('placing');
    try {
      const result = await checkoutApi.createOrder({
        items: items.map((i) => ({
          artworkId: i.artworkId,
          variantId: i.variantId,
          quantity: i.quantity,
        })),
        customerEmail: shipping.email,
        shippingAddress: {
          fullName: shipping.fullName,
          line1: shipping.line1,
          line2: shipping.line2 || undefined,
          city: shipping.city,
          state: shipping.state,
          postalCode: shipping.postalCode,
          country: shipping.country,
          phone: shipping.phone || undefined,
        },
      });

      clearCart();
      const orderNumber = result.data?.order?.orderNumber;
      router.push(`/order/confirmation/${orderNumber}`);
    } catch (err: any) {
      toast.error('Order failed', { description: err.message || 'Please try again.' });
      setStep('review');
    } finally {
      setPlacing(false);
    }
  }

  if (items.length === 0 && step === 'cart') {
    return (
      <div className="container-narrow py-24 text-center">
        <ShoppingBag size={48} style={{ color: 'var(--fg-subtle)', margin: '0 auto 1.5rem' }} />
        <h1 className="font-display text-4xl font-light mb-4">Your bag is empty</h1>
        <p className="mb-8" style={{ color: 'var(--fg-muted)' }}>Add artworks from the gallery to get started.</p>
        <Link href="/gallery" className="btn btn-primary btn-lg">Browse Gallery</Link>
      </div>
    );
  }

  return (
    <div className="container-gallery py-12">
      {/* Header */}
      <div className="mb-10">
        <h1 className="font-display text-4xl md:text-5xl font-light mb-6" style={{ letterSpacing: '-0.02em' }}>
          Checkout
        </h1>

        {/* Simulated mode banner */}
        {isSimulated && (
          <div
            className="flex items-start gap-3 p-4 mb-6"
            style={{ background: 'var(--status-simulated-bg)', border: '1px solid var(--status-simulated)', borderRadius: '2px' }}
            role="alert"
          >
            <AlertTriangle size={18} style={{ color: 'var(--status-simulated)', flexShrink: 0, marginTop: '2px' }} />
            <div>
              <p className="font-mono text-xs uppercase tracking-widest font-medium" style={{ color: 'var(--status-simulated)' }}>
                Pre-Launch Preview Mode
              </p>
              <p className="text-sm mt-1" style={{ color: 'var(--status-simulated)' }}>
                This is a simulated checkout experience. No payment will be collected and no order will be fulfilled. Your order will be recorded as a preview order only.
              </p>
            </div>
          </div>
        )}

        {/* Step indicator */}
        <nav aria-label="Checkout steps">
          <ol className="flex items-center gap-2">
            {STEPS.map((s, i) => {
              const current = STEP_INDEX(step);
              const isActive = i === current;
              const isComplete = i < current;
              return (
                <li key={s.key} className="flex items-center gap-2">
                  <span
                    className="font-mono text-xs uppercase tracking-widest"
                    style={{
                      color: isActive ? 'var(--fg-primary)' : isComplete ? 'var(--fg-muted)' : 'var(--fg-subtle)',
                      fontWeight: isActive ? 600 : 400,
                    }}
                    aria-current={isActive ? 'step' : undefined}
                  >
                    {isComplete ? '✓ ' : ''}{s.label}
                  </span>
                  {i < STEPS.length - 1 && (
                    <ChevronRight size={12} style={{ color: 'var(--fg-subtle)' }} aria-hidden="true" />
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
      </div>

      <div className="grid lg:grid-cols-3 gap-12">
        {/* Main content */}
        <div className="lg:col-span-2">
          {/* ─ STEP 1: Cart Review ─ */}
          {step === 'cart' && (
            <section aria-labelledby="cart-heading">
              <h2 id="cart-heading" className="font-display text-2xl font-light mb-6">Review Your Bag</h2>
              <ul className="space-y-6">
                {items.map((item) => (
                  <li key={`${item.artworkId}-${item.variantId}`} className="flex gap-4" style={{ borderBottom: '1px solid var(--border-subtle)', paddingBottom: '1.5rem' }}>
                    <div className="relative w-24 h-28 flex-shrink-0 overflow-hidden" style={{ border: '1px solid var(--border-subtle)' }}>
                      <Image
                        src={item.coverImageUrl || 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=200&q=70'}
                        alt={item.coverImageAlt}
                        fill
                        sizes="96px"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <p className="font-mono text-xs uppercase tracking-widest mb-1" style={{ color: 'var(--fg-muted)' }}>{item.artistName}</p>
                      <p className="font-display text-xl font-light">{item.artworkTitle}</p>
                      {item.variantTitle && (
                        <p className="font-mono text-xs mt-1" style={{ color: 'var(--fg-muted)' }}>{item.variantTitle}</p>
                      )}
                      <div className="flex items-center justify-between mt-3">
                        <span className="font-mono text-sm" style={{ color: 'var(--fg-muted)' }}>Qty: {item.quantity}</span>
                        <span className="price">{formatPriceDollars(item.priceDollars * item.quantity)}</span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="mt-8">
                <button onClick={() => setStep('shipping')} className="btn btn-primary btn-lg w-full">
                  Continue to Shipping <ChevronRight size={16} />
                </button>
                <Link href="/gallery" className="btn btn-ghost btn-md w-full mt-3" style={{ color: 'var(--fg-muted)' }}>
                  Continue shopping
                </Link>
              </div>
            </section>
          )}

          {/* ─ STEP 2: Shipping ─ */}
          {step === 'shipping' && (
            <section aria-labelledby="shipping-heading">
              <h2 id="shipping-heading" className="font-display text-2xl font-light mb-6">Shipping &amp; Contact</h2>
              <form
                onSubmit={(e) => { e.preventDefault(); setStep('review'); }}
                noValidate
                id="shipping-form"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="sm:col-span-2">
                    <label className="form-label" htmlFor="s-fullName">Full Name *</label>
                    <input id="s-fullName" type="text" required autoComplete="name" value={shipping.fullName}
                      onChange={(e) => setShipping(s => ({ ...s, fullName: e.target.value }))}
                      className="form-input" placeholder="Jane Smith" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="form-label" htmlFor="s-email">Email Address *</label>
                    <input id="s-email" type="email" required autoComplete="email" value={shipping.email}
                      onChange={(e) => setShipping(s => ({ ...s, email: e.target.value }))}
                      className="form-input" placeholder="jane@example.com" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="form-label" htmlFor="s-line1">Address Line 1 *</label>
                    <input id="s-line1" type="text" required autoComplete="address-line1" value={shipping.line1}
                      onChange={(e) => setShipping(s => ({ ...s, line1: e.target.value }))}
                      className="form-input" placeholder="123 Main Street" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="form-label" htmlFor="s-line2">Address Line 2</label>
                    <input id="s-line2" type="text" autoComplete="address-line2" value={shipping.line2}
                      onChange={(e) => setShipping(s => ({ ...s, line2: e.target.value }))}
                      className="form-input" placeholder="Apt, suite, unit (optional)" />
                  </div>
                  <div>
                    <label className="form-label" htmlFor="s-city">City *</label>
                    <input id="s-city" type="text" required autoComplete="address-level2" value={shipping.city}
                      onChange={(e) => setShipping(s => ({ ...s, city: e.target.value }))}
                      className="form-input" placeholder="New York" />
                  </div>
                  <div>
                    <label className="form-label" htmlFor="s-state">State / Province *</label>
                    <input id="s-state" type="text" required autoComplete="address-level1" value={shipping.state}
                      onChange={(e) => setShipping(s => ({ ...s, state: e.target.value }))}
                      className="form-input" placeholder="NY" />
                  </div>
                  <div>
                    <label className="form-label" htmlFor="s-postal">Postal Code *</label>
                    <input id="s-postal" type="text" required autoComplete="postal-code" value={shipping.postalCode}
                      onChange={(e) => setShipping(s => ({ ...s, postalCode: e.target.value }))}
                      className="form-input" placeholder="10001" />
                  </div>
                  <div>
                    <label className="form-label" htmlFor="s-country">Country *</label>
                    <select id="s-country" required autoComplete="country" value={shipping.country}
                      onChange={(e) => setShipping(s => ({ ...s, country: e.target.value }))}
                      className="form-select">
                      <option value="US">United States</option>
                      <option value="CA">Canada</option>
                      <option value="GB">United Kingdom</option>
                      <option value="AU">Australia</option>
                      <option value="DE">Germany</option>
                      <option value="FR">France</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="form-label" htmlFor="s-phone">Phone (optional)</label>
                    <input id="s-phone" type="tel" autoComplete="tel" value={shipping.phone}
                      onChange={(e) => setShipping(s => ({ ...s, phone: e.target.value }))}
                      className="form-input" placeholder="+1 (555) 000-0000" />
                  </div>
                </div>

                <div className="flex gap-4 mt-8">
                  <button type="button" onClick={() => setStep('cart')} className="btn btn-secondary btn-lg flex-1">
                    Back
                  </button>
                  <button type="submit" className="btn btn-primary btn-lg flex-1">
                    Review Order <ChevronRight size={16} />
                  </button>
                </div>
              </form>
            </section>
          )}

          {/* ─ STEP 3: Review ─ */}
          {(step === 'review' || step === 'placing') && (
            <section aria-labelledby="review-heading">
              <h2 id="review-heading" className="font-display text-2xl font-light mb-6">Review Order</h2>

              {/* Shipping summary */}
              <div className="p-5 mb-6" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-subtle)' }}>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-mono text-xs uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>Delivering to</h3>
                  <button onClick={() => setStep('shipping')} className="font-mono text-xs uppercase tracking-widest hover:underline" style={{ color: 'var(--fg-muted)' }}>Edit</button>
                </div>
                <p className="text-sm" style={{ lineHeight: 1.7 }}>
                  <strong>{shipping.fullName}</strong><br />
                  {shipping.line1}{shipping.line2 ? `, ${shipping.line2}` : ''}<br />
                  {shipping.city}, {shipping.state} {shipping.postalCode}<br />
                  {shipping.country}
                </p>
                <p className="font-mono text-xs mt-2" style={{ color: 'var(--fg-muted)' }}>{shipping.email}</p>
              </div>

              {/* Payment notice */}
              <div className="p-5 mb-8" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-subtle)' }}>
                <div className="flex items-center gap-2 mb-2">
                  <Lock size={14} style={{ color: 'var(--fg-muted)' }} />
                  <h3 className="font-mono text-xs uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>Payment</h3>
                </div>
                {isSimulated ? (
                  <p className="text-sm" style={{ color: 'var(--fg-secondary)' }}>
                    This is a preview order. No payment is required or collected.
                    When the gallery launches, you'll be able to pay securely via Stripe.
                  </p>
                ) : (
                  <p className="text-sm" style={{ color: 'var(--fg-secondary)' }}>
                    Secure payment via Stripe. Your card details are never stored.
                  </p>
                )}
              </div>

              <div className="flex gap-4">
                <button onClick={() => setStep('shipping')} className="btn btn-secondary btn-lg flex-1" disabled={placing}>
                  Back
                </button>
                <button
                  onClick={handlePlaceOrder}
                  disabled={placing}
                  className="btn btn-primary btn-lg flex-1"
                  aria-busy={placing}
                >
                  {placing ? 'Placing order...' : isSimulated ? 'Place Preview Order' : 'Place Order'}
                </button>
              </div>
            </section>
          )}
        </div>

        {/* Order summary sidebar */}
        <div>
          <div className="sticky top-24 p-6" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-subtle)' }}>
            <h2 className="font-mono text-xs uppercase tracking-widest mb-6" style={{ color: 'var(--fg-muted)' }}>Order Summary</h2>
            <ul className="space-y-4 mb-6">
              {items.map((item) => (
                <li key={`${item.artworkId}-${item.variantId}`} className="flex gap-3">
                  <div className="relative w-14 h-16 flex-shrink-0 overflow-hidden" style={{ border: '1px solid var(--border-subtle)' }}>
                    <Image src={item.coverImageUrl || 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=200&q=70'} alt={item.coverImageAlt} fill sizes="56px" className="object-cover" />
                    <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full text-[10px] font-mono flex items-center justify-center" style={{ background: 'var(--fg-primary)', color: 'var(--fg-inverse)' }}>
                      {item.quantity}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{item.artworkTitle}</p>
                    {item.variantTitle && <p className="font-mono text-xs" style={{ color: 'var(--fg-muted)' }}>{item.variantTitle}</p>}
                  </div>
                  <span className="price text-sm flex-shrink-0">{formatPriceDollars(item.priceDollars * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <div className="hairline mb-4" />
            <div className="space-y-2 mb-4">
              <div className="flex justify-between">
                <span className="text-sm" style={{ color: 'var(--fg-muted)' }}>Subtotal</span>
                <span className="price text-sm">{formatPriceDollars(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm" style={{ color: 'var(--fg-muted)' }}>Shipping</span>
                <span className="price text-sm">{formatPriceDollars(SHIPPING_COST)}</span>
              </div>
            </div>
            <div className="hairline mb-4" />
            <div className="flex justify-between items-baseline">
              <span className="font-medium">Total</span>
              <span className="price price--large">{formatPriceDollars(total)}</span>
            </div>
            {isSimulated && (
              <p className="font-mono text-xs mt-4" style={{ color: 'var(--status-simulated)', letterSpacing: '0.06em' }}>
                PREVIEW — NO CHARGE
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
