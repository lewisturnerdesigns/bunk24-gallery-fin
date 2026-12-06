'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Menu, X, ShoppingBag } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useCart } from '@/components/providers/CartProvider';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { href: '/gallery', label: 'Gallery' },
  { href: '/artists', label: 'Artists' },
  { href: '/collections', label: 'Collections' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { itemCount, openCart } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setMenuOpen(false), [pathname]);

  const isAdmin = pathname?.startsWith('/admin');
  if (isAdmin) return null;

  const isHomeHeroTop = pathname === '/' && !scrolled && !menuOpen;

  return (
    <header
      role="banner"
      className={cn(
        'fixed top-0 left-0 right-0 z-30 transition-all duration-300',
        scrolled || menuOpen
          ? 'backdrop-blur-xl border-b border-[var(--border-subtle)]'
          : 'bg-transparent'
      )}
      style={{
        backgroundColor: scrolled || menuOpen ? 'var(--surface-glass)' : 'transparent',
        backgroundImage: isHomeHeroTop
          ? 'linear-gradient(to bottom, rgba(13,13,15,0.58) 0%, transparent 100%)'
          : undefined,
        color: isHomeHeroTop ? '#F8F7F4' : 'var(--fg-primary)',
      }}
    >
      <div className="container-gallery">
        <div className="flex items-center justify-between h-[72px]">
          {/* Logo */}
          <Link
            href="/"
            className="font-display text-2xl font-light tracking-[0.22em] uppercase transition-opacity hover:opacity-80"
            aria-label="Bunk24 — Home"
            style={{ color: isHomeHeroTop ? '#F8F7F4' : 'var(--fg-primary)' }}
          >
            Bunk24
          </Link>

          {/* Desktop Nav with Antigravity-style floating active pill */}
          <nav
            aria-label="Main navigation"
            className="hidden md:flex items-center gap-1 px-2 py-1.5 rounded-full"
            style={{
              backgroundColor: isHomeHeroTop
                ? 'rgba(248, 247, 244, 0.08)'
                : 'rgba(125, 125, 135, 0.07)',
              border: isHomeHeroTop
                ? '1px solid rgba(248, 247, 244, 0.14)'
                : '1px solid var(--border-subtle)',
              backdropFilter: 'blur(12px)',
            }}
          >
            {NAV_LINKS.map(({ href, label }) => {
              const active = pathname === href || (href !== '/' && pathname?.startsWith(href));
              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    'relative px-4 py-1.5 rounded-full font-sans text-sm tracking-wide transition-colors duration-200',
                    isHomeHeroTop
                      ? active
                        ? 'text-[#0D0D0F] font-medium'
                        : 'text-[#F8F7F4]/80 hover:text-[#F8F7F4]'
                      : active
                        ? 'text-[var(--fg-inverse)] font-medium'
                        : 'text-[var(--fg-muted)] hover:text-[var(--fg-primary)]'
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="header-nav-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-full -z-10"
                      style={{
                        backgroundColor: isHomeHeroTop ? '#F8F7F4' : 'var(--fg-primary)',
                      }}
                    />
                  )}
                  <span className="relative z-10">{label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            {/* Cart */}
            <button
              onClick={openCart}
              aria-label={`Open cart — ${itemCount} item${itemCount !== 1 ? 's' : ''}`}
              className="btn btn-ghost btn-sm p-2.5 rounded-full relative"
              style={{ color: isHomeHeroTop ? '#F8F7F4' : 'var(--fg-primary)' }}
            >
              <ShoppingBag size={18} />
              {itemCount > 0 && (
                <span
                  className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full text-[10px] font-mono font-medium flex items-center justify-center"
                  style={{
                    background: isHomeHeroTop ? '#F8F7F4' : 'var(--fg-primary)',
                    color: isHomeHeroTop ? '#0D0D0F' : 'var(--fg-inverse)',
                  }}
                  aria-hidden="true"
                >
                  {itemCount > 9 ? '9+' : itemCount}
                </span>
              )}
            </button>

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              className="btn btn-ghost btn-sm p-2.5 rounded-full md:hidden"
              style={{ color: isHomeHeroTop ? '#F8F7F4' : 'var(--fg-primary)' }}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden border-t border-[var(--border-default)] bg-[var(--bg-primary)]"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
          >
            <nav className="container-gallery py-6 flex flex-col gap-1">
              {NAV_LINKS.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    'py-3.5 px-2 font-sans text-base border-b border-[var(--border-subtle)] transition-colors',
                    'hover:text-[var(--fg-primary)]',
                    pathname === href ? 'text-[var(--fg-primary)] font-medium' : 'text-[var(--fg-muted)]'
                  )}
                >
                  {label}
                </Link>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
