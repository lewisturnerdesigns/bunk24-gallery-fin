'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const currentYear = new Date().getFullYear();

const FOOTER_LINKS = {
  gallery: [
    { href: '/gallery', label: 'All Works' },
    { href: '/gallery?type=ORIGINAL', label: 'Originals' },
    { href: '/gallery?type=PRINT', label: 'Prints' },
    { href: '/collections', label: 'Collections' },
  ],
  artists: [
    { href: '/artists/turner', label: 'TURNER' },
    { href: '/artists', label: 'All Artists' },
  ],
  info: [
    { href: '/about', label: 'About' },
    { href: '/contact', label: 'Contact & Inquiries' },
  ],
};

export function SiteFooter() {
  const pathname = usePathname();
  if (pathname?.startsWith('/admin')) return null;

  return (
    <footer role="contentinfo" style={{ borderTop: '1px solid var(--border-default)', background: 'var(--bg-secondary)' }}>
      <div className="container-gallery py-16 md:py-20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 mb-14">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="font-display text-2xl font-light tracking-widest uppercase">
              Bunk24
            </Link>
            <p className="mt-4 text-sm" style={{ color: 'var(--fg-muted)', lineHeight: 1.75 }}>
              A contemporary art gallery featuring TURNER and an international roster of original paintings, mixed media, and archival print editions.
            </p>
          </div>

          {/* Gallery links */}
          <div>
            <h3 className="section-label mb-4">Gallery</h3>
            <ul className="space-y-3">
              {FOOTER_LINKS.gallery.map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} className="text-sm transition-colors hover:text-[var(--fg-primary)]" style={{ color: 'var(--fg-muted)' }}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Artist links */}
          <div>
            <h3 className="section-label mb-4">Artists</h3>
            <ul className="space-y-3">
              {FOOTER_LINKS.artists.map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} className="text-sm transition-colors hover:text-[var(--fg-primary)]" style={{ color: 'var(--fg-muted)' }}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Info links */}
          <div>
            <h3 className="section-label mb-4">Info</h3>
            <ul className="space-y-3">
              {FOOTER_LINKS.info.map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} className="text-sm transition-colors hover:text-[var(--fg-primary)]" style={{ color: 'var(--fg-muted)' }}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="hairline mb-6" />

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <p className="font-mono text-xs" style={{ color: 'var(--fg-subtle)', letterSpacing: '0.06em' }}>
            &copy; {currentYear} Bunk24. All rights reserved.
          </p>
          <p className="font-mono text-xs" style={{ color: 'var(--fg-subtle)', letterSpacing: '0.06em' }}>
            bunk24.com
          </p>
        </div>
      </div>
    </footer>
  );
}
