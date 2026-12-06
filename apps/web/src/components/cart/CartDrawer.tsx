'use client';

import { useCart } from '@/components/providers/CartProvider';
import { X, Minus, Plus, ShoppingBag, ArrowRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';

function formatPrice(dollars: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(dollars);
}

export function CartDrawer() {
  const { items, itemCount, subtotal, isOpen, closeCart, removeItem, updateQuantity } = useCart();
  const checkoutMode = process.env.NEXT_PUBLIC_CHECKOUT_MODE || 'simulated';

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            key="overlay"
            className="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeCart}
            aria-hidden="true"
          />

          {/* Drawer */}
          <motion.aside
            key="drawer"
            className="cart-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Shopping cart"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6" style={{ borderBottom: '1px solid var(--border-default)' }}>
              <div>
                <h2 className="font-display text-xl font-light">Your Bag</h2>
                <p className="font-mono text-xs mt-0.5" style={{ color: 'var(--fg-muted)', letterSpacing: '0.06em' }}>
                  {itemCount} {itemCount === 1 ? 'item' : 'items'}
                </p>
              </div>
              <button
                onClick={closeCart}
                aria-label="Close cart"
                className="btn btn-ghost btn-sm p-2 rounded-full"
              >
                <X size={20} />
              </button>
            </div>

            {/* Simulated mode notice */}
            {checkoutMode === 'simulated' && (
              <div className="px-6 py-3" style={{ background: 'var(--status-simulated-bg)' }}>
                <p className="font-mono text-xs" style={{ color: 'var(--status-simulated)', letterSpacing: '0.06em' }}>
                  PRE-LAUNCH PREVIEW — No charges will be processed
                </p>
              </div>
            )}

            {/* Items */}
            <div className="flex-1 overflow-y-auto">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full gap-4 p-8 text-center">
                  <ShoppingBag size={40} style={{ color: 'var(--fg-subtle)' }} />
                  <div>
                    <p className="font-display text-xl font-light">Your bag is empty</p>
                    <p className="text-sm mt-1" style={{ color: 'var(--fg-muted)' }}>
                      Add artworks from the gallery
                    </p>
                  </div>
                  <Link href="/gallery" onClick={closeCart} className="btn btn-secondary btn-sm mt-2">
                    Browse Gallery
                  </Link>
                </div>
              ) : (
                <ul className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                  {items.map((item) => (
                    <li key={`${item.artworkId}-${item.variantId}`} className="p-6 flex gap-4">
                      {/* Thumbnail */}
                      <div className="relative w-20 h-20 flex-shrink-0 overflow-hidden" style={{ border: '1px solid var(--border-subtle)' }}>
                        <Image
                          src={item.coverImageUrl || 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=200&q=70'}
                          alt={item.coverImageAlt}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <Link
                          href={`/artwork/${item.artworkSlug}`}
                          className="font-display text-base font-light leading-tight hover:underline"
                          onClick={closeCart}
                        >
                          {item.artworkTitle}
                        </Link>
                        <p className="font-mono text-xs mt-0.5" style={{ color: 'var(--fg-muted)' }}>
                          {item.artistName}
                        </p>
                        {item.variantTitle && (
                          <p className="font-mono text-xs mt-0.5" style={{ color: 'var(--fg-muted)' }}>
                            {item.variantTitle}
                          </p>
                        )}

                        <div className="flex items-center justify-between mt-3">
                          {/* Quantity */}
                          <div className="flex items-center gap-2" role="group" aria-label="Quantity">
                            <button
                              onClick={() => updateQuantity(item.artworkId, item.variantId, item.quantity - 1)}
                              aria-label="Decrease quantity"
                              className="btn btn-ghost btn-sm p-1 rounded"
                            >
                              <Minus size={12} />
                            </button>
                            <span className="font-mono text-sm w-6 text-center">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.artworkId, item.variantId, item.quantity + 1)}
                              aria-label="Increase quantity"
                              className="btn btn-ghost btn-sm p-1 rounded"
                            >
                              <Plus size={12} />
                            </button>
                          </div>

                          <span className="price">{formatPrice(item.priceDollars * item.quantity)}</span>
                        </div>
                      </div>

                      {/* Remove */}
                      <button
                        onClick={() => removeItem(item.artworkId, item.variantId)}
                        aria-label={`Remove ${item.artworkTitle} from cart`}
                        className="btn btn-ghost btn-sm p-1 self-start rounded"
                        style={{ color: 'var(--fg-muted)' }}
                      >
                        <X size={14} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="p-6" style={{ borderTop: '1px solid var(--border-default)' }}>
                <div className="flex justify-between items-baseline mb-4">
                  <span className="font-mono text-xs uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>
                    Subtotal
                  </span>
                  <span className="price price--large">{formatPrice(subtotal)}</span>
                </div>
                <p className="font-mono text-xs mb-4" style={{ color: 'var(--fg-muted)' }}>
                  Shipping calculated at checkout
                </p>
                <Link
                  href="/checkout"
                  className="btn btn-primary btn-lg w-full"
                  onClick={closeCart}
                >
                  Proceed to Checkout
                  <ArrowRight size={16} />
                </Link>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
