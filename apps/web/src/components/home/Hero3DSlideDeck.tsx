'use client';

import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from 'lucide-react';
import { formatPriceDollars } from '@/lib/api';

export interface HeroSlideItem {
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

interface Hero3DSlideDeckProps {
  items: HeroSlideItem[];
  activeIndex: number;
  onActiveIndexChange: (index: number) => void;
}

/**
 * Compute shortest circular offset from activeIndex so slides wrap smoothly in 3D space.
 */
function getCircularOffset(index: number, activeIndex: number, total: number): number {
  let offset = index - activeIndex;
  if (offset > total / 2) offset -= total;
  if (offset < -total / 2) offset += total;
  return offset;
}

export function Hero3DSlideDeck({
  items,
  activeIndex,
  onActiveIndexChange,
}: Hero3DSlideDeckProps) {
  const prefersReducedMotion = useReducedMotion();
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const total = items.length;

  const goNext = useCallback(() => {
    if (total <= 1) return;
    onActiveIndexChange((activeIndex + 1) % total);
  }, [activeIndex, onActiveIndexChange, total]);

  const goPrev = useCallback(() => {
    if (total <= 1) return;
    onActiveIndexChange((activeIndex - 1 + total) % total);
  }, [activeIndex, onActiveIndexChange, total]);

  useEffect(() => {
    if (prefersReducedMotion || isPaused || isHovered || total <= 1) return;
    const timer = window.setInterval(() => {
      onActiveIndexChange((activeIndex + 1) % total);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [activeIndex, isHovered, isPaused, onActiveIndexChange, prefersReducedMotion, total]);

  if (total === 0) return null;

  const activeItem = items[activeIndex] ?? items[0];

  return (
    <div
      className="relative w-full select-none"
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured gallery works in 3D"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          goNext();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          goPrev();
        }
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setTilt({ rotateX: 0, rotateY: 0 });
      }}
      onPointerMove={(e) => {
        if (prefersReducedMotion) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        setTilt({ rotateX: -ny * 7, rotateY: nx * 9 });
      }}
    >
      {/* 3D Perspective Stage */}
      <div
        className="relative mx-auto flex items-center justify-center"
        style={{
          height: 'clamp(380px, 54vh, 540px)',
          perspective: '1400px',
          transformStyle: 'preserve-3d',
        }}
      >
        {items.map((item, idx) => {
          const offset = getCircularOffset(idx, activeIndex, total);
          const absOffset = Math.abs(offset);
          const isCenter = offset === 0;
          const isVisible = absOffset <= 2;

          if (!isVisible) return null;

          const translateX = offset * 155;
          const translateZ = isCenter ? 70 : -absOffset * 135;
          const rotateY = prefersReducedMotion ? 0 : offset * -24 + (isCenter ? tilt.rotateY : 0);
          const rotateX = prefersReducedMotion ? 0 : isCenter ? tilt.rotateX : 0;
          const scale = isCenter ? 1 : Math.max(0.68, 1 - absOffset * 0.16);
          const opacity = isCenter ? 1 : absOffset === 1 ? 0.72 : 0.34;
          const zIndex = 30 - absOffset * 10;
          const href = item.href || `/artwork/${item.slug}`;

          return (
            <motion.div
              key={item.id}
              initial={false}
              animate={{
                x: translateX,
                z: translateZ,
                rotateY,
                rotateX,
                scale,
                opacity,
              }}
              transition={{
                type: 'spring',
                stiffness: 240,
                damping: 28,
                mass: 0.9,
              }}
              drag={isCenter && total > 1 ? 'x' : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.18}
              onDragEnd={(_, info) => {
                if (info.offset.x < -55) goNext();
                else if (info.offset.x > 55) goPrev();
              }}
              style={{
                position: 'absolute',
                width: 'clamp(235px, 28vw, 330px)',
                aspectRatio: '3 / 4',
                zIndex,
                transformStyle: 'preserve-3d',
                cursor: isCenter ? 'grab' : 'pointer',
              }}
              onClick={() => {
                if (!isCenter) onActiveIndexChange(idx);
              }}
            >
              <div
                className="relative h-full w-full overflow-hidden"
                style={{
                  borderRadius: '4px',
                  border: isCenter
                    ? '1px solid rgba(232, 213, 163, 0.45)'
                    : '1px solid rgba(248, 247, 244, 0.16)',
                  boxShadow: isCenter
                    ? '0 32px 80px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(248, 247, 244, 0.08)'
                    : '0 18px 45px rgba(0, 0, 0, 0.45)',
                  background: '#141418',
                }}
              >
                <Image
                  src={item.imageUrl}
                  alt={item.imageAlt}
                  fill
                  priority={idx < 3}
                  sizes="(max-width: 768px) 260px, 340px"
                  className="object-cover pointer-events-none"
                  style={{
                    filter: isCenter ? 'brightness(0.96)' : 'brightness(0.68) saturate(0.85)',
                    transition: 'filter 400ms ease',
                  }}
                />

                {/* Glass scrim on card bottom */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      'linear-gradient(to top, rgba(13,13,15,0.92) 0%, rgba(13,13,15,0.22) 45%, transparent 100%)',
                  }}
                />

                {/* Top pill badge on centered card */}
                {isCenter && (
                  <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                    <span
                      className="font-mono text-[10px] uppercase tracking-[0.16em] px-2.5 py-1 rounded-full backdrop-blur-md"
                      style={{
                        background: 'rgba(13, 13, 15, 0.56)',
                        color: '#F8F7F4',
                        border: '1px solid rgba(248, 247, 244, 0.18)',
                      }}
                    >
                      {item.type === 'PRINT' ? 'Print Edition' : 'Original'}
                    </span>
                    {item.price ? (
                      <span
                        className="font-mono text-[11px] px-2.5 py-1 rounded-full backdrop-blur-md"
                        style={{
                          background: 'rgba(248, 247, 244, 0.14)',
                          color: '#E8D5A3',
                          border: '1px solid rgba(232, 213, 163, 0.3)',
                        }}
                      >
                        {formatPriceDollars(item.price)}
                      </span>
                    ) : null}
                  </div>
                )}

                {/* Bottom metadata + direct link on center card */}
                <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-5">
                  <p
                    className="font-mono text-[10px] uppercase tracking-[0.16em] mb-1"
                    style={{ color: 'rgba(232, 213, 163, 0.88)' }}
                  >
                    {item.artistName}
                  </p>
                  <div className="flex items-end justify-between gap-3">
                    <div className="min-w-0">
                      <p
                        className="font-display text-xl sm:text-2xl font-light truncate"
                        style={{ color: '#F8F7F4' }}
                      >
                        {item.title}
                      </p>
                      {isCenter && item.medium && (
                        <p
                          className="font-mono text-[10px] truncate mt-1"
                          style={{ color: 'rgba(248, 247, 244, 0.62)' }}
                        >
                          {item.medium}
                        </p>
                      )}
                    </div>
                    {isCenter && (
                      <Link
                        href={href}
                        aria-label={`View ${item.title}`}
                        className="flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center transition-transform duration-200 hover:scale-110"
                        style={{
                          background: '#F8F7F4',
                          color: '#0D0D0F',
                        }}
                      >
                        <ArrowUpRight size={16} />
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Carousel Controls Bar */}
      {total > 1 && (
        <div className="mt-5 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous artwork slide"
            className="w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md transition-colors hover:bg-white/15"
            style={{
              background: 'rgba(248, 247, 244, 0.08)',
              border: '1px solid rgba(248, 247, 244, 0.2)',
              color: '#F8F7F4',
            }}
          >
            <ArrowLeft size={15} />
          </button>

          {/* Dots + live counter */}
          <div
            className="flex items-center gap-2 px-3.5 py-2 rounded-full backdrop-blur-md"
            style={{
              background: 'rgba(248, 247, 244, 0.08)',
              border: '1px solid rgba(248, 247, 244, 0.16)',
            }}
          >
            {items.map((slide, i) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => onActiveIndexChange(i)}
                aria-label={`Show ${slide.title} (${i + 1} of ${total})`}
                aria-current={i === activeIndex ? 'true' : undefined}
                className="transition-all duration-300 rounded-full"
                style={{
                  width: i === activeIndex ? '20px' : '6px',
                  height: '6px',
                  background: i === activeIndex ? '#E8D5A3' : 'rgba(248, 247, 244, 0.35)',
                }}
              />
            ))}
            <span
              className="font-mono text-[10px] ml-1.5 tracking-widest"
              style={{ color: 'rgba(248, 247, 244, 0.72)' }}
            >
              {String(activeIndex + 1).padStart(2, '0')}/{String(total).padStart(2, '0')}
            </span>
          </div>

          <button
            type="button"
            onClick={goNext}
            aria-label="Next artwork slide"
            className="w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md transition-colors hover:bg-white/15"
            style={{
              background: 'rgba(248, 247, 244, 0.08)',
              border: '1px solid rgba(248, 247, 244, 0.2)',
              color: '#F8F7F4',
            }}
          >
            <ArrowRight size={15} />
          </button>

          {/* WCAG 2.2.2 Pause / Play control for auto-advancing slide deck */}
          {!prefersReducedMotion && (
            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              aria-label={isPaused ? 'Play slide rotation' : 'Pause slide rotation'}
              className="w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md transition-colors hover:bg-white/15"
              style={{
                background: 'rgba(248, 247, 244, 0.08)',
                border: '1px solid rgba(248, 247, 244, 0.2)',
                color: '#F8F7F4',
              }}
              title={isPaused ? 'Play rotation' : 'Pause rotation'}
            >
              {isPaused ? <Play size={14} /> : <Pause size={14} />}
            </button>
          )}
        </div>
      )}

      {/* Screen-reader live readout of active slide */}
      <p className="sr-only" aria-live="polite">
        Showing {activeItem.title} by {activeItem.artistName}
      </p>
    </div>
  );
}
