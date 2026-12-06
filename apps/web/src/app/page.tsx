import type { Metadata } from 'next';
import { HomeClient } from '@/components/home/HomeClient';

export const metadata: Metadata = {
  title: 'Bunk24 | Contemporary Art Gallery',
  description:
    'Bunk24 is a contemporary art gallery featuring TURNER and an international roster of original paintings, mixed media, and archival print editions.',
};

const FALLBACK_ORIGINALS = [
  {
    id: 'local-abstract',
    slug: 'abstract',
    href: '/gallery?type=ORIGINAL',
    title: 'Abstract',
    artistName: 'TURNER',
    imageUrl: '/artists/turner/Abstract.png',
    imageAlt: 'TURNER — Abstract original painting',
  },
  {
    id: 'local-regal',
    slug: 'regal',
    href: '/gallery?type=ORIGINAL',
    title: 'Regal',
    artistName: 'TURNER',
    imageUrl: '/artists/turner/regal.png',
    imageAlt: 'TURNER — Regal original painting',
  },
  {
    id: 'local-inception',
    slug: 'inception',
    href: '/gallery?type=ORIGINAL',
    title: 'Inception',
    artistName: 'TURNER',
    imageUrl: '/artists/turner/inception.png',
    imageAlt: 'TURNER — Inception original painting',
  },
  {
    id: 'local-rhino',
    slug: 'rhino',
    href: '/gallery?type=ORIGINAL',
    title: 'Rhino',
    artistName: 'TURNER',
    imageUrl: '/artists/turner/rhino.png',
    imageAlt: 'TURNER — Rhino original painting',
  },
];

async function getHomeData() {
  const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';
  try {
    const [artistsRes, artworksRes, signalsRes] = await Promise.allSettled([
      fetch(`${apiBase}/artists`, { next: { revalidate: 3600 } }),
      fetch(`${apiBase}/artworks?limit=12`, { next: { revalidate: 3600 } }),
      fetch(`${apiBase}/signals`, { next: { revalidate: 3600 } }),
    ]);

    const artists = artistsRes.status === 'fulfilled' && artistsRes.value.ok
      ? (await artistsRes.value.json()).data || []
      : [];
    const artworksResult = artworksRes.status === 'fulfilled' && artworksRes.value.ok
      ? await artworksRes.value.json()
      : { data: [] };
    const signals = signalsRes.status === 'fulfilled' && signalsRes.value.ok
      ? (await signalsRes.value.json()).data || []
      : [];

    return { artists, artworks: artworksResult.data || [], signals };
  } catch {
    return { artists: [], artworks: [], signals: [] };
  }
}

export default async function HomePage() {
  const { artists, artworks, signals } = await getHomeData();
  const turner = artists.find((a: any) => a.slug === 'turner');
  const rosterArtists = artists.filter((a: any) => a.slug !== 'turner').slice(0, 4);

  const mappedOriginals = artworks
    .filter((a: any) => a.type === 'ORIGINAL')
    .map((a: any) => ({
      id: a.id,
      slug: a.slug,
      title: a.title,
      artistName: a.artist?.name || 'TURNER',
      imageUrl: a.media?.[0]?.url || '/artists/turner/Abstract.png',
      imageAlt: a.media?.[0]?.alt || a.title,
      price: a.price ? Number(a.price) : null,
      medium: a.medium || null,
      type: a.type,
      status: a.status,
    }));

  const apiOriginals = mappedOriginals.slice(0, 4);

  const prints = artworks
    .filter((a: any) => a.type === 'PRINT')
    .slice(0, 4)
    .map((a: any) => ({
      id: a.id,
      slug: a.slug,
      title: a.title,
      artistName: a.artist?.name || 'TURNER',
      imageUrl: a.media?.[0]?.url || '/artists/turner/Abstract.png',
      imageAlt: a.media?.[0]?.alt || a.title,
      price: a.price ? Number(a.price) : null,
      medium: a.medium || null,
      type: a.type,
      status: a.status,
    }));

  const originals = apiOriginals.length > 0 ? apiOriginals : FALLBACK_ORIGINALS;
  const heroSlides =
    mappedOriginals.length > 0
      ? [...mappedOriginals, ...prints].slice(0, 7)
      : FALLBACK_ORIGINALS;
  const heroArtwork = heroSlides[0];

  const artworkById = new Map<string, any>(artworks.map((a: any) => [a.id, a]));
  const enrichedSignals = signals.map((s: any) => {
    const match = artworkById.get(s.artworkId);
    return {
      artworkId: s.artworkId,
      inquiryCount: Number(s.inquiryCount || 0),
      shortlistCount: Number(s.shortlistCount || 0),
      artworkTitle: match?.title,
      artworkSlug: match?.slug,
    };
  });

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ArtGallery',
    name: 'Bunk24',
    url: 'https://bunk24.com',
    description: 'Contemporary art gallery featuring TURNER and an international roster of artists.',
    sameAs: ['https://bunk24.com'],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HomeClient
        turnerName={turner?.name || 'TURNER'}
        heroImageUrl={heroArtwork?.imageUrl || '/artists/turner/Abstract.png'}
        heroImageAlt={heroArtwork?.imageAlt || 'TURNER — Abstract (detail)'}
        heroSlides={heroSlides}
        originals={originals}
        prints={prints}
        rosterArtists={rosterArtists}
        signals={enrichedSignals}
      />
    </>
  );
}
