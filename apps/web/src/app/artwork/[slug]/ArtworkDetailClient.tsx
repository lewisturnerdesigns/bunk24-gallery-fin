'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { toast } from 'sonner';
import { ShoppingBag, MessageSquare, ChevronLeft, ChevronRight, Heart } from 'lucide-react';
import { useCart } from '@/components/providers/CartProvider';
import { formatPriceDollars, signalsApi, inquiriesApi } from '@/lib/api';
import { cn, getStatusClass, getStatusLabel } from '@/lib/utils';

interface ArtworkDetailClientProps {
  artwork: {
    id: string;
    slug: string;
    title: string;
    type: 'ORIGINAL' | 'PRINT';
    status: string;
    artist: { slug: string; name: string };
    year: number | null;
    medium: string | null;
    dimensions: string | null;
    price: number | null;
    description: string | null;
    media: { url: string; alt: string }[];
    variants: { id: string; title: string; price: number; available: boolean }[];
    originalArtwork: { slug: string; title: string } | null;
    printEditions: PrintEdition[];
    inquiryCount: number;
    shortlistCount: number;
    lastAcquiredLabel: string | null;
  };
}

type PrintEdition = {
  id: string;
  slug: string;
  title: string;
  media?: { url: string; alt: string }[];
};

export function ArtworkDetailClient({ artwork }: ArtworkDetailClientProps) {
  const { addItem } = useCart();
  const [selectedVariantId, setSelectedVariantId] = useState<string | undefined>(
    artwork.variants?.[0]?.id
  );
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [inquiryForm, setInquiryForm] = useState({ name: '', email: '', message: '' });
  const [submittingInquiry, setSubmittingInquiry] = useState(false);
  const [shortlisted, setShortlisted] = useState(false);

  const checkoutMode = process.env.NEXT_PUBLIC_CHECKOUT_MODE || 'simulated';
  const isAvailable = artwork.status === 'AVAILABLE';
  const isOriginal = artwork.type === 'ORIGINAL';
  const selectedVariant = artwork.variants?.find((variant) => variant.id === selectedVariantId);

  const displayPrice = selectedVariant
    ? selectedVariant.price
    : artwork.price;

  function handleAddToBag() {
    if (!isAvailable) return;
    addItem({
      artworkId: artwork.id,
      artworkSlug: artwork.slug,
      artworkTitle: artwork.title,
      coverImageUrl: artwork.media?.[0]?.url || '',
      coverImageAlt: artwork.media?.[0]?.alt || artwork.title,
      artistName: artwork.artist?.name || '',
      variantId: selectedVariantId,
      variantTitle: selectedVariant?.title,
      priceDollars: Number(displayPrice),
      quantity: 1,
    });
    toast.success(`Added to bag`, { description: artwork.title });
  }

  async function handleShortlist() {
    if (shortlisted) return;
    try {
      await signalsApi.create({ artworkId: artwork.id, type: 'SHORTLIST' });
      setShortlisted(true);
      toast.success('Added to your shortlist');
    } catch {
      toast.error('Could not save shortlist');
    }
  }

  async function handleInquirySubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmittingInquiry(true);
    try {
      await inquiriesApi.create({ artworkId: artwork.id, ...inquiryForm });
      toast.success('Inquiry submitted', { description: "We'll be in touch shortly." });
      setInquiryOpen(false);
      setInquiryForm({ name: '', email: '', message: '' });
    } catch {
      toast.error('Failed to submit inquiry. Please try again.');
    } finally {
      setSubmittingInquiry(false);
    }
  }

  const images = artwork.media || [];

  return (
    <div className="container-gallery py-12">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-8">
        <ol className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>
          <li><Link href="/gallery" className="hover:text-[var(--fg-primary)] transition-colors">Gallery</Link></li>
          <li aria-hidden="true">/</li>
          <li><Link href={`/artists/${artwork.artist?.slug}`} className="hover:text-[var(--fg-primary)] transition-colors">{artwork.artist?.name}</Link></li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" style={{ color: 'var(--fg-primary)' }}>{artwork.title}</li>
        </ol>
      </nav>

      <div className="grid lg:grid-cols-2 gap-16 items-start">
        {/* Image viewer */}
        <div>
          {/* Main image */}
          <div
            className="relative overflow-hidden mb-4"
            style={{ aspectRatio: '4/5', border: '1px solid var(--border-subtle)' }}
          >
            {images.length > 0 ? (
              <Image
                src={images[activeImageIndex]?.url}
                alt={images[activeImageIndex]?.alt || artwork.title}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
                priority
              />
            ) : (
              <div className="skeleton w-full h-full" />
            )}

            {images.length > 1 && (
              <>
                <button
                  onClick={() => setActiveImageIndex(i => Math.max(0, i - 1))}
                  disabled={activeImageIndex === 0}
                  aria-label="Previous image"
                  className="absolute left-3 top-1/2 -translate-y-1/2 btn btn-ghost btn-sm p-2 rounded-full"
                  style={{ background: 'rgba(248,247,244,0.9)' }}
                >
                  <ChevronLeft size={18} style={{ color: '#0D0D0F' }} />
                </button>
                <button
                  onClick={() => setActiveImageIndex(i => Math.min(images.length - 1, i + 1))}
                  disabled={activeImageIndex === images.length - 1}
                  aria-label="Next image"
                  className="absolute right-3 top-1/2 -translate-y-1/2 btn btn-ghost btn-sm p-2 rounded-full"
                  style={{ background: 'rgba(248,247,244,0.9)' }}
                >
                  <ChevronRight size={18} style={{ color: '#0D0D0F' }} />
                </button>
              </>
            )}
          </div>

          {/* Thumbnails */}
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  aria-label={`View image ${idx + 1}`}
                  aria-current={activeImageIndex === idx}
                  className="relative flex-shrink-0 overflow-hidden transition-opacity"
                  style={{
                    width: 72, height: 90,
                    border: activeImageIndex === idx
                      ? '2px solid var(--fg-primary)'
                      : '1px solid var(--border-subtle)',
                    opacity: activeImageIndex === idx ? 1 : 0.6,
                  }}
                >
                  <Image src={img.url} alt={img.alt || `Thumbnail ${idx + 1}`} fill sizes="72px" className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info & actions */}
        <div className="sticky top-24">
          <div className="flex items-center gap-3 mb-4">
            <span className="font-mono text-xs uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>
              {artwork.artist?.name}
            </span>
            <span className={cn('badge', getStatusClass(artwork.status))}>
              {getStatusLabel(artwork.status)}
            </span>
          </div>

          <h1 className="font-display font-light mb-2" style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', letterSpacing: '-0.02em', lineHeight: 1.1 }}>
            {artwork.title}
          </h1>

          <p className="font-mono text-xs mb-8" style={{ color: 'var(--fg-muted)' }}>
            {[artwork.year, artwork.medium, artwork.dimensions].filter(Boolean).join(' · ')}
          </p>

          {/* Price */}
          {displayPrice && (
            <div className="mb-6">
              <span className="price price--large">
                {formatPriceDollars(displayPrice)}
              </span>
            </div>
          )}

          {/* Simulated badge */}
          {checkoutMode === 'simulated' && isAvailable && (
            <div className="badge badge--simulated mb-6">
              Pre-Launch Preview — no charges processed
            </div>
          )}

          {/* Print variants */}
          {!isOriginal && artwork.variants?.length > 0 && (
            <div className="mb-6">
              <label className="form-label" htmlFor="variant-select">Select Size</label>
              <select
                id="variant-select"
                value={selectedVariantId}
                onChange={(e) => setSelectedVariantId(e.target.value)}
                className="form-select"
                aria-label="Select print size"
              >
                {artwork.variants.map((v) => (
                  <option key={v.id} value={v.id} disabled={!v.available}>
                    {v.title} — ${Number(v.price).toFixed(2)}{!v.available ? ' (sold out)' : ''}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* CTA Buttons */}
          <div className="flex flex-col gap-3 mb-8">
            {isAvailable && displayPrice ? (
              <button
                onClick={handleAddToBag}
                className="btn btn-primary btn-lg"
                aria-label={`Add ${artwork.title} to bag`}
              >
                <ShoppingBag size={18} />
                Add to Bag
              </button>
            ) : null}

            {isOriginal && (
              <button
                onClick={() => setInquiryOpen(!inquiryOpen)}
                className="btn btn-secondary btn-lg"
                aria-label="Inquire about this artwork"
                aria-expanded={inquiryOpen}
              >
                <MessageSquare size={18} />
                {isAvailable ? 'Inquire' : 'Ask about availability'}
              </button>
            )}

            <button
              onClick={handleShortlist}
              className={cn('btn btn-ghost btn-md', shortlisted && 'pointer-events-none')}
              aria-label={shortlisted ? 'Already shortlisted' : 'Add to shortlist'}
              aria-pressed={shortlisted}
            >
              <Heart size={16} style={{ fill: shortlisted ? 'currentColor' : 'none' }} />
              {shortlisted ? 'Shortlisted' : 'Add to Shortlist'}
            </button>
          </div>

          {/* Inquiry form */}
          {inquiryOpen && (
            <form onSubmit={handleInquirySubmit} className="p-6 mb-8" style={{ border: '1px solid var(--border-default)', background: 'var(--bg-secondary)' }}>
              <h2 className="font-display text-xl font-light mb-4">Inquiry</h2>
              <div className="space-y-4">
                <div>
                  <label className="form-label" htmlFor="inquiry-name">Your Name</label>
                  <input
                    id="inquiry-name"
                    type="text"
                    required
                    value={inquiryForm.name}
                    onChange={(e) => setInquiryForm(f => ({ ...f, name: e.target.value }))}
                    className="form-input"
                    placeholder="Full name"
                  />
                </div>
                <div>
                  <label className="form-label" htmlFor="inquiry-email">Email</label>
                  <input
                    id="inquiry-email"
                    type="email"
                    required
                    value={inquiryForm.email}
                    onChange={(e) => setInquiryForm(f => ({ ...f, email: e.target.value }))}
                    className="form-input"
                    placeholder="you@example.com"
                  />
                </div>
                <div>
                  <label className="form-label" htmlFor="inquiry-message">Message</label>
                  <textarea
                    id="inquiry-message"
                    required
                    rows={4}
                    value={inquiryForm.message}
                    onChange={(e) => setInquiryForm(f => ({ ...f, message: e.target.value }))}
                    className="form-textarea"
                    placeholder={`I'm interested in ${artwork.title}...`}
                  />
                </div>
                <button type="submit" disabled={submittingInquiry} className="btn btn-primary btn-md w-full">
                  {submittingInquiry ? 'Sending...' : 'Send Inquiry'}
                </button>
              </div>
            </form>
          )}

          {/* Signals */}
          {(artwork.inquiryCount > 0 || artwork.shortlistCount > 0) && (
            <div className="flex gap-6 mb-8">
              {artwork.inquiryCount > 0 && (
                <div>
                  <p className="font-mono text-xs uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>Inquiries</p>
                  <p className="font-display text-2xl font-light">{artwork.inquiryCount}</p>
                </div>
              )}
              {artwork.shortlistCount > 0 && (
                <div>
                  <p className="font-mono text-xs uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>Shortlisted</p>
                  <p className="font-display text-2xl font-light">{artwork.shortlistCount}</p>
                </div>
              )}
              {artwork.lastAcquiredLabel && (
                <div>
                  <p className="font-mono text-xs uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>Last Acquired</p>
                  <p className="font-mono text-sm">{artwork.lastAcquiredLabel}</p>
                </div>
              )}
            </div>
          )}

          {/* Description */}
          {artwork.description && (
            <div>
              <div className="hairline mb-6" />
              <h2 className="font-mono text-xs uppercase tracking-widest mb-4" style={{ color: 'var(--fg-muted)' }}>About this work</h2>
              <p className="leading-relaxed" style={{ color: 'var(--fg-secondary)' }}>
                {artwork.description}
              </p>
            </div>
          )}

          {isOriginal && artwork.printEditions?.length > 0 && (
            <div className="mt-8">
              <div className="hairline mb-6" />
              <h2 className="font-mono text-xs uppercase tracking-widest mb-4" style={{ color: 'var(--fg-muted)' }}>
                Print editions
              </h2>
              <div className="space-y-3">
                {artwork.printEditions.map((print) => (
                  <Link
                    key={print.id}
                    href={`/artwork/${print.slug}`}
                    className="flex items-center gap-3 p-3"
                    style={{ border: '1px solid var(--border-default)' }}
                  >
                    {print.media?.[0] && (
                      <div className="relative w-12 h-14 flex-shrink-0 overflow-hidden">
                        <Image src={print.media[0].url} alt={print.media[0].alt || print.title} fill sizes="48px" className="object-cover" />
                      </div>
                    )}
                    <span className="text-sm">{print.title}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {!isOriginal && artwork.originalArtwork && (
            <div className="mt-8">
              <div className="hairline mb-6" />
              <Link
                href={`/artwork/${artwork.originalArtwork.slug}`}
                className="font-mono text-xs uppercase tracking-widest underline underline-offset-4"
                style={{ color: 'var(--fg-muted)' }}
              >
                View original: {artwork.originalArtwork.title}
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
