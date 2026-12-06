'use client';

import { useRef, useState } from 'react';
import {
  motion,
  MotionConfig,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';

const ANTIGRAVITY_EASE = [0.16, 1, 0.3, 1] as const;

export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={{ ease: ANTIGRAVITY_EASE, duration: 0.7 }}>
      {children}
    </MotionConfig>
  );
}

/**
 * Hairline scroll progress bar pinned to the top edge of the viewport.
 */
export function ScrollProgressLine() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{
        scaleX,
        transformOrigin: '0% 50%',
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: '2px',
        background: 'linear-gradient(90deg, var(--accent-warm), var(--accent))',
        zIndex: 60,
        pointerEvents: 'none',
      }}
    />
  );
}

/**
 * Masked upward kinetic headline reveal inspired by spatial editorial sites.
 */
export function KineticHeadline({
  children,
  delay = 0,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <div className={`overflow-hidden ${className}`}>
      <motion.div
        initial={{ y: '105%', opacity: 0 }}
        whileInView={{ y: '0%', opacity: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.85, delay, ease: ANTIGRAVITY_EASE }}
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Weightless scroll-triggered viewport entrance.
 */
export function SpatialReveal({
  children,
  delay = 0,
  y = 28,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y, scale: 0.985 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.75, delay, ease: ANTIGRAVITY_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Stagger container + item pair for artwork grids and roster strips.
 */
export function SpatialStaggerGrid({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.08 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.07,
            delayChildren: 0.04,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function SpatialStaggerItem({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 24, scale: 0.975 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: { duration: 0.65, ease: ANTIGRAVITY_EASE },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * GPU-composited scroll parallax wrapper for hero imagery and architectural plates.
 */
export function SpatialParallax({
  children,
  offset = 64,
  className = '',
}: {
  children: React.ReactNode;
  offset?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [0, offset]);
  const scale = useTransform(scrollYProgress, [0, 1], [1.02, 1.1]);

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <motion.div style={{ y, scale }} className="h-full w-full">
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Subtle pointer-reactive spotlight surface for modern interactive depth.
 */
export function InteractiveSpotlight({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const [coords, setCoords] = useState({ x: 50, y: 50, active: false });

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        setCoords({
          x: ((e.clientX - rect.left) / rect.width) * 100,
          y: ((e.clientY - rect.top) / rect.height) * 100,
          active: true,
        });
      }}
      onPointerLeave={() => setCoords((prev) => ({ ...prev, active: false }))}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          opacity: coords.active ? 1 : 0,
          background: `radial-gradient(420px circle at ${coords.x}% ${coords.y}%, var(--glow-ambient), transparent 68%)`,
          zIndex: 1,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
