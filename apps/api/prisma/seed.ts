import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding Bunk24 gallery database...');

  // ─── Admin User ────────────────────────────────────────────────────────────
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@bunk24.com';
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) {
    throw new Error('ADMIN_PASSWORD must be set before seeding.');
  }
  const hashedPassword = await bcrypt.hash(adminPassword, 12);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: { password: hashedPassword },
    create: {
      email: adminEmail,
      password: hashedPassword,
      name: process.env.ADMIN_NAME || 'Gallery Admin',
      role: 'admin',
    },
  });
  console.log(`✅ Admin user: ${admin.email}`);

  // ─── Artists ────────────────────────────────────────────────────────────────
  const turner = await prisma.artist.upsert({
    where: { slug: 'turner' },
    update: {},
    create: {
      slug: 'turner',
      name: 'TURNER',
      bio: 'TURNER is a visionary contemporary artist whose work explores the tension between chaos and order through bold geometric abstraction. Working across oil, mixed media, and large-scale print editions, TURNER\'s practice interrogates materiality, perception, and the quiet violence of modern space. Featured internationally and held in private collections across North America and Europe.',
      isFeatured: true,
      featuredRank: 1,
      imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80',
      website: 'https://bunk24.com/artists/turner',
      instagram: '@turnerartist',
    },
  });

  const mara = await prisma.artist.upsert({
    where: { slug: 'mara-voss' },
    update: {},
    create: {
      slug: 'mara-voss',
      name: 'Mara Voss',
      bio: 'Mara Voss works in oil and encaustic, building luminous, layered surfaces that speak to memory, landscape, and loss. Her intimate canvases have been shown in group exhibitions throughout the Northeast.',
      isFeatured: false,
      featuredRank: 2,
      imageUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=800&q=80',
      instagram: '@maravossart',
    },
  });

  const sol = await prisma.artist.upsert({
    where: { slug: 'sol-reyes' },
    update: {},
    create: {
      slug: 'sol-reyes',
      name: 'Sol Reyes',
      bio: 'Sol Reyes is a multimedia artist and printmaker based in New York. His work fuses digital processes with traditional etching to produce editions that interrogate urban systems and collective memory.',
      isFeatured: false,
      featuredRank: 3,
      imageUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=800&q=80',
      instagram: '@solreyesprints',
    },
  });

  const naomi = await prisma.artist.upsert({
    where: { slug: 'naomi-chen' },
    update: {},
    create: {
      slug: 'naomi-chen',
      name: 'Naomi Chen',
      bio: 'Naomi Chen\'s sculptural paintings dissolve the boundary between canvas and object. Working with poured acrylic, resin, and found materials, she creates works of startling chromatic intensity.',
      isFeatured: false,
      featuredRank: 4,
      imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800&q=80',
      instagram: '@naomichenart',
    },
  });

  console.log(`✅ Artists seeded: TURNER, Mara Voss, Sol Reyes, Naomi Chen`);

  // ─── Collections ───────────────────────────────────────────────────────────
  const thresholdCollection = await prisma.collection.upsert({
    where: { slug: 'threshold' },
    update: {},
    create: {
      slug: 'threshold',
      title: 'Threshold',
      description: 'Works exploring liminal states — the boundary between figuration and abstraction, silence and noise, presence and absence. A defining body of work from TURNER\'s most critically received period.',
      coverImageUrl: 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=1200&q=80',
    },
  });

  const fragmentCollection = await prisma.collection.upsert({
    where: { slug: 'fragments' },
    update: {},
    create: {
      slug: 'fragments',
      title: 'Fragments',
      description: 'An ongoing series examining how disruption and incompleteness can reveal hidden structures. Works in oil, mixed media, and archival print.',
      coverImageUrl: 'https://images.unsplash.com/photo-1579762715459-0e1adfae5b6e?w=1200&q=80',
    },
  });

  console.log(`✅ Collections seeded: Threshold, Fragments`);

  // ─── Original Artworks (TURNER) ────────────────────────────────────────────
  const rift = await prisma.artwork.upsert({
    where: { slug: 'rift-no-1' },
    update: {},
    create: {
      slug: 'rift-no-1',
      title: 'Rift No. 1',
      type: 'ORIGINAL',
      status: 'AVAILABLE',
      artistId: turner.id,
      collectionId: thresholdCollection.id,
      description: 'Oil and oil stick on linen. A violent diagonal cleaves the picture plane, exposing a luminous ochre beneath layers of near-black titanium white. The composition enacts tension through restraint — much is implied, little resolved.',
      year: 2024,
      medium: 'Oil and oil stick on linen',
      dimensions: '72 × 54 in (183 × 137 cm)',
      price: 12500,
      media: {
        create: [
          { url: 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=1200&q=80', alt: 'Rift No. 1 — full view', sortOrder: 0 },
          { url: 'https://images.unsplash.com/photo-1579762715459-0e1adfae5b6e?w=1200&q=80', alt: 'Rift No. 1 — detail', sortOrder: 1 },
        ],
      },
    },
  });

  const caesura = await prisma.artwork.upsert({
    where: { slug: 'caesura' },
    update: {},
    create: {
      slug: 'caesura',
      title: 'Caesura',
      type: 'ORIGINAL',
      status: 'SOLD',
      artistId: turner.id,
      collectionId: thresholdCollection.id,
      description: 'Monumental canvas in which a single horizontal band of raw umber bisects the field. What reads initially as minimalism reveals, on closer inspection, complex layering and reworking over eighteen months.',
      year: 2023,
      medium: 'Oil on canvas',
      dimensions: '96 × 60 in (244 × 152 cm)',
      price: 18000,
      media: {
        create: [
          { url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1200&q=80', alt: 'Caesura — full view', sortOrder: 0 },
        ],
      },
    },
  });

  const groundwork = await prisma.artwork.upsert({
    where: { slug: 'groundwork-iii' },
    update: {},
    create: {
      slug: 'groundwork-iii',
      title: 'Groundwork III',
      type: 'ORIGINAL',
      status: 'AVAILABLE',
      artistId: turner.id,
      collectionId: fragmentCollection.id,
      description: 'Third in an ongoing series interrogating ground as both physical substrate and conceptual foundation. Layered encaustic over oil on panel produces a surface of extraordinary tactile richness.',
      year: 2024,
      medium: 'Encaustic and oil on panel',
      dimensions: '48 × 36 in (122 × 91 cm)',
      price: 8800,
      media: {
        create: [
          { url: 'https://images.unsplash.com/photo-1515405295579-ba7b45403062?w=1200&q=80', alt: 'Groundwork III — full view', sortOrder: 0 },
        ],
      },
    },
  });

  const signal = await prisma.artwork.upsert({
    where: { slug: 'signal' },
    update: {},
    create: {
      slug: 'signal',
      title: 'Signal',
      type: 'ORIGINAL',
      status: 'RESERVED',
      artistId: mara.id,
      collectionId: null,
      description: 'Voss\'s most ambitious canvas to date. A landscape reduced to pure chromatic signal — the horizon as vibration, as frequency, as event.',
      year: 2024,
      medium: 'Oil on linen',
      dimensions: '60 × 48 in (152 × 122 cm)',
      price: 6200,
      media: {
        create: [
          { url: 'https://images.unsplash.com/photo-1512757776214-26d36777b513?w=1200&q=80', alt: 'Signal by Mara Voss', sortOrder: 0 },
        ],
      },
    },
  });

  const infrastructure = await prisma.artwork.upsert({
    where: { slug: 'infrastructure-i' },
    update: {},
    create: {
      slug: 'infrastructure-i',
      title: 'Infrastructure I',
      type: 'ORIGINAL',
      status: 'AVAILABLE',
      artistId: sol.id,
      collectionId: fragmentCollection.id,
      description: 'Drypoint etching over archival digital print. The urban grid appears as both map and wound. Edition of 3, with 2 APs.',
      year: 2023,
      medium: 'Drypoint and archival pigment on cotton rag',
      dimensions: '30 × 22 in (76 × 56 cm)',
      price: 3400,
      media: {
        create: [
          { url: 'https://images.unsplash.com/photo-1455849318743-b2233052fcff?w=1200&q=80', alt: 'Infrastructure I by Sol Reyes', sortOrder: 0 },
        ],
      },
    },
  });

  const accumulation = await prisma.artwork.upsert({
    where: { slug: 'accumulation' },
    update: {},
    create: {
      slug: 'accumulation',
      title: 'Accumulation',
      type: 'ORIGINAL',
      status: 'AVAILABLE',
      artistId: naomi.id,
      collectionId: null,
      description: 'Poured resin over acrylic on cradled panel. Layers of translucent color build geological depth, the surface at once frozen and alive.',
      year: 2024,
      medium: 'Poured resin and acrylic on panel',
      dimensions: '36 × 36 in (91 × 91 cm)',
      price: 5600,
      media: {
        create: [
          { url: 'https://images.unsplash.com/photo-1500462918059-b1a0cb512f1d?w=1200&q=80', alt: 'Accumulation by Naomi Chen', sortOrder: 0 },
        ],
      },
    },
  });

  console.log(`✅ Artworks seeded: Rift No. 1, Caesura, Groundwork III, Signal, Infrastructure I, Accumulation`);

  // ─── Approved Customer Signals ─────────────────────────────────────────────
  await prisma.customerSignal.createMany({
    data: [
      { artworkId: rift.id, type: 'SHORTLIST', status: 'APPROVED' },
      { artworkId: rift.id, type: 'SHORTLIST', status: 'APPROVED' },
      { artworkId: rift.id, type: 'INQUIRY', status: 'APPROVED' },
      { artworkId: groundwork.id, type: 'SHORTLIST', status: 'APPROVED' },
      { artworkId: caesura.id, type: 'INQUIRY', status: 'APPROVED' },
    ],
    skipDuplicates: true,
  });

  console.log(`✅ Customer signals seeded`);
  console.log('\n🎨 Bunk24 gallery database seeded successfully!');
  console.log(`\n📋 Admin credentials:`);
  console.log(`   Email:    ${adminEmail}`);
  console.log(`   Password: stored in apps/api/.env`);
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
