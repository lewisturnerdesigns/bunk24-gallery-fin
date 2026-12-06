'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { SpatialParticleField } from '@/components/motion/SpatialParticleField';
import { Hero3DSlideDeck, type HeroSlideItem } from '@/components/home/Hero3DSlideDeck';
import {
  KineticHeadline,
  SpatialParallax,
  SpatialReveal,
  SpatialStaggerGrid,
  SpatialStaggerItem,
  InteractiveSpotlight,
} from '@/components/motion/MotionPrimitives';

interface ArtworkPreview {
  id: string;
  slug: string;
  href?: string;
  title: string;
  artistName: string;
  imageUrl: string;
  imageAlt: string;
  price?: number | null;
  medium?: string | null;
  type?: string;
  status?: string;
}

interface ArtistPreview {
  id: string;
  slug: string;
  name: string;
  imageUrl: string | null;
}

interface SignalPreview {
  artworkId: string;
  inquiryCount: number;
  shortlistCount: number;
  artworkTitle?: string;
  artworkSlug?: string;
}

interface HomeClientProps {
  turnerName: string;
  heroImageUrl: string;
  heroImageAlt: string;
  heroSlides: HeroSlideItem[];
  originals: ArtworkPreview[];
  prints: ArtworkPreview[];
  rosterArtists: ArtistPreview[];
  signals: SignalPreview[];
}

export function HomeClient({
  turnerName,
  heroImageUrl,
  heroImageAlt,
  heroSlides,
  originals,
  prints,
  rosterArtists,
  signals,
}: HomeClientProps) {
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const currentHeroBg = heroSlides[activeSlideIndex] || {
    imageUrl: heroImageUrl,
    imageAlt: heroImageAlt,
  };

  return (
    <>
      {/* ─── Hero with 3D Spatial Slide Deck & Particle Field ─────── */}
      <section
        className="relative min-h-[96dvh] flex flex-col justify-center overflow-hidden"
        aria-labelledby="hero-title"
        style={{ paddingTop: '88px', paddingBottom: '56px', background: '#0D0D0F' }}
      >
        {/* Background parallax artwork synced with active 3D slide */}
        <SpatialParallax offset={64} className="absolute inset-0 z-0">
          <div className="relative h-full w-full">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentHeroBg.imageUrl}
                initial={{ opacity: 0.25, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0.25 }}
                transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
                className="relative h-full w-full"
              >
                <Image
                  src={currentHeroBg.imageUrl}
                  alt={currentHeroBg.imageAlt}
                  fill
                  priority
                  sizes="100vw"
                  className="object-cover"
                  style={{ filter: 'brightness(0.32) blur(10px) saturate(1.1)', transform: 'scale(1.08)' }}
                />
              </motion.div>
            </AnimatePresence>
          </div>
        </SpatialParallax>

        {/* Atmospheric vignette + editorial dark gradient */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[1] pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 75% 60% at 72% 45%, rgba(196,168,90,0.16) 0%, transparent 65%), linear-gradient(to top, rgba(13,13,15,0.95) 0%, rgba(13,13,15,0.56) 55%, rgba(13,13,15,0.48) 100%)',
          }}
        />

        {/* Antigravity-inspired interactive dot/constellation canvas */}
        <div className="absolute inset-0 z-[2]">
          <SpatialParticleField forceDarkCanvas density={64} />
        </div>

        {/* Hero 2-column spatial stage */}
        <div className="relative z-10 container-gallery py-8 md:py-12">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            <div className="lg:col-span-6">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full mb-7 backdrop-blur-md"
                style={{
                  background: 'rgba(248, 247, 244, 0.08)',
                  border: '1px solid rgba(248, 247, 244, 0.16)',
                }}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full ambient-dot"
                  style={{ backgroundColor: '#E8D5A3' }}
                  aria-hidden="true"
                />
                <span className="font-mono text-[11px] uppercase tracking-[0.18em]" style={{ color: 'rgba(248,247,244,0.85)' }}>
                  Featured Artist &middot; Studio Archive
                </span>
              </motion.div>

              <KineticHeadline>
                <h1 id="hero-title" className="hero-title mb-6" style={{ color: '#F8F7F4' }}>
                  {turnerName}
                </h1>
              </KineticHeadline>

              <motion.p
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
                className="hero-subtitle mb-10"
                style={{ color: 'rgba(248,247,244,0.78)', maxWidth: '46ch' }}
              >
                Works exploring the tension between chaos and order through bold geometric abstraction
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-wrap gap-4"
              >
                <Link
                  href="/artists/turner"
                  className="btn btn-lg group"
                  style={{ background: '#F8F7F4', color: '#0D0D0F', borderColor: '#F8F7F4' }}
                >
                  View TURNER&apos;s Work
                  <ArrowRight size={18} className="transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
                <Link
                  href="/gallery"
                  className="btn btn-lg backdrop-blur-md"
                  style={{
                    background: 'rgba(248,247,244,0.06)',
                    color: '#F8F7F4',
                    borderColor: 'rgba(248,247,244,0.34)',
                  }}
                >
                  Browse Gallery
                </Link>
              </motion.div>
            </div>

            <div className="lg:col-span-6">
              <Hero3DSlideDeck
                items={heroSlides}
                activeIndex={activeSlideIndex}
                onActiveIndexChange={setActiveSlideIndex}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ─── Originals vs. Prints Split ─────────────────────────── */}
      <section className="py-20 md:py-28" aria-labelledby="works-heading">
        <div className="container-gallery">
          <SpatialReveal className="flex items-end justify-between gap-6 mb-12 md:mb-14">
            <div>
              <p className="section-label mb-3">The Collection</p>
              <h2 id="works-heading" className="section-heading">Original Works &amp; Prints</h2>
            </div>
            <Link href="/gallery" className="btn btn-secondary btn-sm hidden md:inline-flex">
              View All <ArrowRight size={14} />
            </Link>
          </SpatialReveal>

          <div className="grid md:grid-cols-2 gap-10 lg:gap-14">
            {/* Originals */}
            <div>
              <div className="flex items-center justify-between mb-6 pb-3 border-b border-[var(--border-subtle)]">
                <h3 className="font-mono text-xs uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>
                  Original Works
                </h3>
                <Link href="/gallery?type=ORIGINAL" className="font-mono text-xs uppercase tracking-widest hover:underline" style={{ color: 'var(--fg-muted)' }}>
                  See All
                </Link>
              </div>
              <SpatialStaggerGrid className="grid grid-cols-2 gap-4 sm:gap-5">
                {originals.map((artwork) => (
                  <SpatialStaggerItem key={artwork.id}>
                    <Link
                      href={artwork.href || `/artwork/${artwork.slug}`}
                      className="group relative block overflow-hidden artwork-card"
                      aria-label={`${artwork.title} by ${artwork.artistName}`}
                    >
                      <div className="artwork-card__image" style={{ aspectRatio: '3/4' }}>
                        <Image
                          src={artwork.imageUrl}
                          alt={artwork.imageAlt}
                          fill
                          sizes="(max-width: 768px) 50vw, 25vw"
                          className="object-cover"
                        />
                      </div>
                      <div className="absolute inset-0 pointer-events-none" style={{ background: 'linear-gradient(to top, rgba(13,13,15,0.82) 0%, transparent 55%)' }} />
                      <div className="absolute bottom-0 left-0 right-0 p-4">
                        <p className="font-display text-base font-light" style={{ color: '#F8F7F4' }}>{artwork.title}</p>
                        <p className="font-mono text-[10px] mt-0.5 uppercase tracking-wider" style={{ color: 'rgba(248,247,244,0.68)' }}>{artwork.artistName}</p>
                      </div>
                    </Link>
                  </SpatialStaggerItem>
                ))}
              </SpatialStaggerGrid>
            </div>

            {/* Prints */}
            <div>
              <div className="flex items-center justify-between mb-6 pb-3 border-b border-[var(--border-subtle)]">
                <h3 className="font-mono text-xs uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>
                  Print Editions
                </h3>
                <Link href="/gallery?type=PRINT" className="font-mono text-xs uppercase tracking-widest hover:underline" style={{ color: 'var(--fg-muted)' }}>
                  See All
                </Link>
              </div>
              <SpatialStaggerGrid className="grid grid-cols-2 gap-4 sm:gap-5">
                {prints.length > 0
                  ? prints.map((artwork) => (
                      <SpatialStaggerItem key={artwork.id}>
                        <Link
                          href={`/artwork/${artwork.slug}`}
                          className="group relative block overflow-hidden artwork-card"
                          aria-label={`${artwork.title} by ${artwork.artistName}`}
                        >
                          <div className="artwork-card__image" style={{ aspectRatio: '3/4' }}>
                            <Image
                              src={artwork.imageUrl}
                              alt={artwork.imageAlt}
                              fill
                              sizes="(max-width: 768px) 50vw, 25vw"
                              className="object-cover"
                            />
                          </div>
                          <div className="absolute inset-0 pointer-events-none" style={{ background: 'linear-gradient(to top, rgba(13,13,15,0.82) 0%, transparent 55%)' }} />
                          <div className="absolute bottom-0 left-0 right-0 p-4">
                            <p className="font-display text-base font-light" style={{ color: '#F8F7F4' }}>{artwork.title}</p>
                            <p className="font-mono text-[10px] mt-0.5 uppercase tracking-wider" style={{ color: 'rgba(248,247,244,0.68)' }}>Print Edition</p>
                          </div>
                        </Link>
                      </SpatialStaggerItem>
                    ))
                  : [1, 2, 3, 4].map((n) => (
                      <div key={n} className="skeleton" style={{ aspectRatio: '3/4' }} />
                    ))}
              </SpatialStaggerGrid>
            </div>
          </div>

          <div className="mt-10 md:hidden">
            <Link href="/gallery" className="btn btn-secondary btn-md w-full">
              View All Works <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* ─── Artist Roster Strip ───────────────────────────────── */}
      {rosterArtists.length > 0 && (
        <section
          style={{
            borderTop: '1px solid var(--border-default)',
            borderBottom: '1px solid var(--border-default)',
            background: 'var(--bg-secondary)',
          }}
          className="py-20 md:py-24"
          aria-labelledby="roster-heading"
        >
          <div className="container-gallery">
            <SpatialReveal className="flex items-end justify-between gap-6 mb-12">
              <div>
                <p className="section-label mb-2">The Roster</p>
                <h2 id="roster-heading" className="section-heading">Artists</h2>
              </div>
              <Link href="/artists" className="btn btn-secondary btn-sm">
                All Artists <ArrowRight size={14} />
              </Link>
            </SpatialReveal>

            <SpatialStaggerGrid className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {rosterArtists.map((artist) => (
                <SpatialStaggerItem key={artist.id}>
                  <Link
                    href={`/artists/${artist.slug}`}
                    className="group block text-center p-4 rounded-sm transition-colors hover:bg-[var(--bg-elevated)]"
                    aria-label={artist.name}
                  >
                    <div
                      className="relative w-full overflow-hidden rounded-full mx-auto mb-5 transition-transform duration-500 group-hover:scale-105"
                      style={{ maxWidth: '148px', aspectRatio: '1/1', border: '1px solid var(--border-default)' }}
                    >
                      <Image
                        src={artist.imageUrl || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&q=80'}
                        alt={`Portrait of ${artist.name}`}
                        fill
                        sizes="148px"
                        className="object-cover"
                      />
                    </div>
                    <p className="font-display text-xl font-light">{artist.name}</p>
                  </Link>
                </SpatialStaggerItem>
              ))}
            </SpatialStaggerGrid>
          </div>
        </section>
      )}

      {/* ─── Customer Signals Band ─────────────────────────────── */}
      {signals.length > 0 && (
        <section className="py-16 md:py-20" aria-labelledby="signals-heading" aria-label="Collector activity">
          <div className="container-gallery">
            <SpatialReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <p className="section-label mb-2" id="signals-heading">Collector Activity</p>
                <p className="font-mono text-xs" style={{ color: 'var(--fg-muted)', letterSpacing: '0.06em' }}>
                  Verified collector interest signals across current exhibitions
                </p>
              </div>
              <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest" style={{ color: 'var(--accent-warm)' }}>
                <Sparkles size={13} aria-hidden="true" />
                {signals.length} Approved Signal{signals.length === 1 ? '' : 's'}
              </span>
            </SpatialReveal>

            <div className="signals-band">
              {signals.slice(0, 8).map((sig, idx) => (
                <InteractiveSpotlight
                  key={sig.artworkId || `signal-${idx}`}
                  className="min-w-[260px] flex-shrink-0 p-1"
                >
                  <div style={{ border: '1px solid var(--border-default)', background: 'var(--bg-secondary)', padding: '1.25rem' }}>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      {sig.shortlistCount > 0 && (
                        <span className="badge badge--available">{sig.shortlistCount} Shortlisted</span>
                      )}
                      {sig.inquiryCount > 0 && (
                        <span className="badge badge--reserved">{sig.inquiryCount} Inquiries</span>
                      )}
                    </div>
                    {sig.artworkSlug && sig.artworkTitle ? (
                      <Link href={`/artwork/${sig.artworkSlug}`} className="font-display text-lg font-light hover:underline block truncate">
                        {sig.artworkTitle}
                      </Link>
                    ) : (
                      <Link href="/gallery" className="font-display text-lg font-light hover:underline block truncate">
                        Featured Work
                      </Link>
                    )}
                  </div>
                </InteractiveSpotlight>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ─── CTA: Inquiry with Ambient Spatial Field ────────────── */}
      <section
        className="relative py-24 md:py-32 overflow-hidden"
        style={{ background: '#0D0D0F' }}
        aria-labelledby="cta-heading"
      >
        <div className="absolute inset-0 z-0 opacity-75">
          <SpatialParticleField forceDarkCanvas density={42} />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[1] pointer-events-none"
          style={{
            background: 'radial-gradient(circle at 50% 50%, rgba(196,168,90,0.12) 0%, transparent 65%)',
          }}
        />
        <SpatialReveal className="container-narrow text-center relative z-10">
          <p className="section-label mb-4" style={{ color: 'rgba(248,247,244,0.55)' }}>Private Collection</p>
          <h2 id="cta-heading" className="section-heading mb-6" style={{ color: '#F8F7F4' }}>
            Interested in a piece?
          </h2>
          <p className="mb-10 mx-auto" style={{ color: 'rgba(248,247,244,0.72)', maxWidth: '48ch' }}>
            For acquisition inquiries, custom arrangements, or studio visits, our team is available to assist serious collectors.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link
              href="/contact"
              className="btn btn-xl group"
              style={{ background: '#F8F7F4', color: '#0D0D0F', borderColor: '#F8F7F4' }}
            >
              Get in Touch
              <ArrowRight size={18} className="transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>
        </SpatialReveal>
      </section>
    </>
  );
}
