import type { Metadata } from 'next';
import { Suspense } from 'react';
import { GalleryContent } from './GalleryContent';
import { KineticHeadline } from '@/components/motion/MotionPrimitives';

export const metadata: Metadata = {
  title: 'Gallery',
  description: 'Browse original paintings, mixed media works, and limited print editions from TURNER and the Bunk24 roster of contemporary artists.',
};

export default function GalleryPage() {
  return (
    <div style={{ paddingTop: '72px' }}>
      <div className="container-gallery py-16 md:py-20">
        <div className="mb-12">
          <p className="section-label mb-3">Browse Works</p>
          <KineticHeadline>
            <h1 className="font-display text-5xl md:text-7xl font-light" style={{ letterSpacing: '-0.02em' }}>Gallery</h1>
          </KineticHeadline>
        </div>
        <Suspense fallback={<GalleryLoading />}>
          <GalleryContent />
        </Suspense>
      </div>
    </div>
  );
}

function GalleryLoading() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {Array.from({ length: 12 }).map((_, i) => (
        <div key={i}>
          <div className="skeleton" style={{ aspectRatio: '4/5', marginBottom: '1rem' }} />
          <div className="skeleton" style={{ height: '1rem', width: '60%', marginBottom: '0.5rem' }} />
          <div className="skeleton" style={{ height: '1.5rem', width: '80%' }} />
        </div>
      ))}
    </div>
  );
}
