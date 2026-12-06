'use client';

import { useEffect, useRef } from 'react';

interface SpatialParticleFieldProps {
  /** Override surface tone when sitting over a dark hero image in light mode */
  forceDarkCanvas?: boolean;
  /** Number of interactive nodes on desktop */
  density?: number;
  className?: string;
}

interface Particle {
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  vx: number;
  vy: number;
  radius: number;
  phase: number;
  speed: number;
  warm: boolean;
}

/**
 * Antigravity-inspired weightless particle & geometric halo field.
 * Uses GPU-friendly 2D canvas with cursor magnetic drift and breathing motion.
 * Respects `prefers-reduced-motion` by rendering a calm static constellation.
 */
export function SpatialParticleField({
  forceDarkCanvas = false,
  density = 64,
  className = '',
}: SpatialParticleFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isDarkSurface = forceDarkCanvas;

    let width = 0;
    let height = 0;
    let animationId = 0;
    const pointer = { x: -9999, y: -9999, active: false };
    let particles: Particle[] = [];

    const createParticles = () => {
      const count = width < 640 ? Math.round(density * 0.55) : density;
      particles = Array.from({ length: count }, (_, i) => {
        const bx = Math.random() * width;
        const by = Math.random() * height;
        return {
          x: bx,
          y: by,
          baseX: bx,
          baseY: by,
          vx: 0,
          vy: 0,
          radius: 1.1 + (i % 3) * 0.55,
          phase: Math.random() * Math.PI * 2,
          speed: 0.004 + Math.random() * 0.006,
          warm: i % 4 === 0,
        };
      });
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createParticles();
    };

    const drawFrame = (time: number) => {
      ctx.clearRect(0, 0, width, height);

      const primaryRgb = isDarkSurface ? '248, 247, 244' : '13, 13, 15';
      const warmRgb = isDarkSurface ? '232, 213, 163' : '139, 105, 20';
      const linkDistance = 120;
      const repelRadius = 155;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (!prefersReducedMotion) {
          p.phase += p.speed;
          const driftX = Math.cos(p.phase + time * 0.00018) * 18;
          const driftY = Math.sin(p.phase * 1.15 + time * 0.00015) * 14;
          const targetX = p.baseX + driftX;
          const targetY = p.baseY + driftY;

          if (pointer.active) {
            const dx = p.x - pointer.x;
            const dy = p.y - pointer.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < repelRadius * repelRadius && distSq > 1) {
              const dist = Math.sqrt(distSq);
              const force = ((repelRadius - dist) / repelRadius) * 2.1;
              p.vx += (dx / dist) * force;
              p.vy += (dy / dist) * force;
            }
          }

          // Spring back to organic drift path
          p.vx += (targetX - p.x) * 0.032;
          p.vy += (targetY - p.y) * 0.032;
          p.vx *= 0.86;
          p.vy *= 0.86;
          p.x += p.vx;
          p.y += p.vy;
        }

        const proximityGlow = pointer.active
          ? Math.max(0, 1 - Math.hypot(p.x - pointer.x, p.y - pointer.y) / 220)
          : 0;

        const alpha = (p.warm ? 0.42 : 0.24) + proximityGlow * 0.48;
        const rgb = p.warm || proximityGlow > 0.35 ? warmRgb : primaryRgb;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius + proximityGlow * 1.1, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
        ctx.fill();

        // Draw subtle spatial constellation lines between close nodes
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const lx = p.x - q.x;
          const ly = p.y - q.y;
          const lDistSq = lx * lx + ly * ly;
          if (lDistSq < linkDistance * linkDistance) {
            const lineAlpha = (1 - Math.sqrt(lDistSq) / linkDistance) * (0.09 + proximityGlow * 0.14);
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(${warmRgb}, ${lineAlpha.toFixed(3)})`;
            ctx.lineWidth = 0.75;
            ctx.stroke();
          }
        }
      }

      if (!prefersReducedMotion) {
        animationId = requestAnimationFrame(drawFrame);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const inside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;
      if (inside) {
        pointer.x = e.clientX - rect.left;
        pointer.y = e.clientY - rect.top;
        pointer.active = true;
      } else {
        pointer.active = false;
      }
    };

    const handlePointerLeave = () => {
      pointer.active = false;
    };

    resize();
    if (prefersReducedMotion) {
      drawFrame(0);
    } else {
      animationId = requestAnimationFrame(drawFrame);
    }

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave);

    return () => {
      cancelAnimationFrame(animationId);
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, [density, forceDarkCanvas]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
