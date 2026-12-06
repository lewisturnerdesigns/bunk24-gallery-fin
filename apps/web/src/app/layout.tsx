import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, Inter, JetBrains_Mono } from 'next/font/google';
import { Toaster } from 'sonner';
import './globals.css';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { CartProvider } from '@/components/providers/CartProvider';
import { MotionProvider, ScrollProgressLine } from '@/components/motion/MotionPrimitives';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { CartDrawer } from '@/components/cart/CartDrawer';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-jetbrains',
  display: 'swap',
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://bunk24.com';

export const viewport: Viewport = {
  themeColor: '#F8F7F4',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Bunk24 | Contemporary Art Gallery',
    template: '%s | Bunk24',
  },
  description:
    'Bunk24 is a contemporary art gallery featuring TURNER and an international roster of original paintings, mixed media, and archival print editions. Collect original artworks and limited prints.',
  keywords: ['contemporary art', 'art gallery', 'TURNER', 'original paintings', 'print editions', 'collect art', 'bunk24'],
  authors: [{ name: 'Bunk24 Gallery', url: siteUrl }],
  creator: 'Bunk24 Gallery',
  publisher: 'Bunk24',
  formatDetection: { telephone: false },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: siteUrl,
    siteName: 'Bunk24',
    title: 'Bunk24 | Contemporary Art Gallery',
    description: 'Original paintings and limited print editions from TURNER and an international roster of contemporary artists.',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Bunk24 Contemporary Art Gallery',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Bunk24 | Contemporary Art Gallery',
    description: 'Original paintings and limited print editions from TURNER and an international roster of contemporary artists.',
    images: ['/og-image.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-theme="light"
      className={`${cormorant.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body>
        <ThemeProvider>
          <MotionProvider>
            <CartProvider>
              <ScrollProgressLine />
              <SiteHeader />
              <CartDrawer />
              <main id="main-content" tabIndex={-1}>
                {children}
              </main>
              <SiteFooter />
              <Toaster
                position="bottom-right"
                toastOptions={{
                  style: {
                    fontFamily: 'var(--font-sans)',
                    borderRadius: '2px',
                  },
                }}
              />
            </CartProvider>
          </MotionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
