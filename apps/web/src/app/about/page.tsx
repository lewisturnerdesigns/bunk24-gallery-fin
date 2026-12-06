import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { SpatialParticleField } from '@/components/motion/SpatialParticleField';
import { KineticHeadline, SpatialReveal } from '@/components/motion/MotionPrimitives';

export const metadata: Metadata = {
  title: 'About',
  description: 'About Bunk24 — a contemporary art gallery dedicated to original paintings, limited print editions, and an international roster of artists.',
};

export default function AboutPage() {
  return (
    <div style={{ paddingTop: '72px' }}>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[var(--border-subtle)]" aria-labelledby="about-heading">
        <div
          className="absolute inset-0 z-0"
          style={{ background: 'linear-gradient(135deg, var(--bg-secondary) 0%, var(--bg-primary) 100%)' }}
        />
        <div className="absolute inset-0 z-[1] opacity-75">
          <SpatialParticleField density={38} />
        </div>
        <div className="container-gallery py-24 md:py-32 relative z-10">
          <p className="section-label mb-4">The Gallery</p>
          <KineticHeadline>
            <h1 id="about-heading" className="font-display font-light mb-6" style={{ fontSize: 'clamp(3rem, 8vw, 7rem)', letterSpacing: '-0.02em', lineHeight: 0.95 }}>
              About
              <br />
              <em style={{ color: 'var(--fg-muted)' }}>Bunk24</em>
            </h1>
          </KineticHeadline>
        </div>
      </section>

      {/* Mission */}
      <section className="py-20 md:py-24" aria-labelledby="mission-heading">
        <SpatialReveal className="container-narrow">
          <p className="section-label mb-6" id="mission-label">Our Mission</p>
          <h2 id="mission-heading" className="font-display text-4xl md:text-5xl font-light mb-8" style={{ letterSpacing: '-0.02em' }}>
            Art that demands attention
          </h2>
          <div className="space-y-6" style={{ color: 'var(--fg-secondary)', lineHeight: 1.8 }}>
            <p>
              Bunk24 is a contemporary art gallery committed to work that challenges, provokes, and endures. We represent a focused roster of artists whose practices engage seriously with questions of materiality, perception, and the conditions of contemporary life.
            </p>
            <p>
              Our primary artist, TURNER, has established an internationally recognized practice through large-scale oil paintings and rigorous print editions. The gallery&apos;s supporting roster brings together painters, printmakers, and mixed media artists whose work complements and contextualizes Turner&apos;s vision.
            </p>
            <p>
              We offer original works for private acquisition, archival print editions for broader distribution, and facilitate direct relationships between artists and collectors who seek to build meaningful holdings.
            </p>
          </div>
        </SpatialReveal>
      </section>

      {/* Gallery image */}
      <SpatialReveal className="container-gallery mb-20 md:mb-24">
        <div className="relative overflow-hidden" style={{ aspectRatio: '21/9', border: '1px solid var(--border-subtle)' }}>
          <Image
            src="https://images.unsplash.com/photo-1536924940846-227afb31e2a5?w=1800&q=85"
            alt="Bunk24 gallery space — white walls with large scale paintings"
            fill
            sizes="100vw"
            className="object-cover"
          />
        </div>
      </SpatialReveal>

      {/* CTA */}
      <section className="pb-24">
        <div className="container-gallery">
          <div className="hairline mb-16" />
          <SpatialReveal className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="font-display text-4xl font-light mb-4" style={{ letterSpacing: '-0.02em' }}>
                Work with us
              </h2>
              <p style={{ color: 'var(--fg-muted)', lineHeight: 1.7 }}>
                Whether you&apos;re a collector seeking a specific work, an institution considering a loan, or a curator interested in our artists, we welcome the conversation.
              </p>
            </div>
            <div className="flex flex-col gap-4">
              <Link href="/contact" className="btn btn-primary btn-lg">
                Contact the Gallery <ArrowRight size={18} />
              </Link>
              <Link href="/gallery" className="btn btn-secondary btn-lg">
                Browse the Collection
              </Link>
            </div>
          </SpatialReveal>
        </div>
      </section>
    </div>
  );
}
