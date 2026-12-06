import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';

export interface ArtworkFilter {
  type?: 'ORIGINAL' | 'PRINT';
  artistSlug?: string;
  collectionSlug?: string;
  status?: 'AVAILABLE' | 'SOLD' | 'RESERVED' | 'HIDDEN';
  page?: number;
  limit?: number;
}

@Injectable()
export class ArtworkService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(filter: ArtworkFilter = {}) {
    const { type, artistSlug, collectionSlug, status, page = 1, limit = 24 } = filter;
    const skip = (page - 1) * limit;

    const where: Prisma.ArtworkWhereInput = {
      isVisible: true,
      ...(type && { type }),
      ...(status ? { status } : { status: { not: 'HIDDEN' } }),
      ...(artistSlug && { artist: { slug: artistSlug } }),
      ...(collectionSlug && { collection: { slug: collectionSlug } }),
    };

    const [data, total] = await Promise.all([
      this.prisma.artwork.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          artist: true,
          collection: true,
          media: { orderBy: { sortOrder: 'asc' }, take: 1 },
        },
      }),
      this.prisma.artwork.count({ where }),
    ]);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findBySlug(slug: string) {
    const artwork = await this.prisma.artwork.findFirst({
      where: { slug, isVisible: true },
      include: {
        artist: true,
        collection: true,
        media: { orderBy: { sortOrder: 'asc' } },
        variants: { orderBy: { price: 'asc' } },
        originalArtwork: {
          include: {
            artist: true,
            media: { orderBy: { sortOrder: 'asc' }, take: 1 },
          },
        },
        printEditions: {
          where: { isVisible: true, status: { not: 'HIDDEN' } },
          include: { media: { orderBy: { sortOrder: 'asc' }, take: 1 } },
          orderBy: { createdAt: 'desc' },
        },
        _count: {
          select: {
            inquiries: true,
            signals: { where: { type: 'SHORTLIST', status: 'APPROVED' } },
          },
        },
      },
    });

    if (!artwork) throw new NotFoundException(`Artwork '${slug}' not found`);

    // Build aggregated signals
    const soldSignal = await this.prisma.customerSignal.findFirst({
      where: { artworkId: artwork.id, type: 'INQUIRY', status: 'APPROVED' },
      orderBy: { createdAt: 'desc' },
    });

    const lastAcquiredLabel =
      artwork.status === 'SOLD' && soldSignal ? this.getTimeLabel(soldSignal.createdAt) : null;

    return {
      ...artwork,
      inquiryCount: artwork._count.inquiries,
      shortlistCount: artwork._count.signals,
      lastAcquiredLabel,
    };
  }

  async findAllAdmin(filter: ArtworkFilter = {}) {
    const { type, page = 1, limit = 50 } = filter;
    const skip = (page - 1) * limit;
    const where: Prisma.ArtworkWhereInput = { ...(type && { type }) };
    const [data, total] = await Promise.all([
      this.prisma.artwork.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          artist: true,
          collection: true,
          media: { take: 1 },
          originalArtwork: { select: { id: true, title: true, slug: true } },
        },
      }),
      this.prisma.artwork.count({ where }),
    ]);
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async create(dto: any) {
    const { mediaUrls, ...rest } = dto;
    return this.prisma.artwork.create({
      data: {
        ...rest,
        ...(mediaUrls?.length && {
          media: {
            create: mediaUrls.map((url: string, i: number) => ({
              url,
              alt: `${rest.title} - image ${i + 1}`,
              sortOrder: i,
            })),
          },
        }),
      },
      include: { artist: true, media: true },
    });
  }

  async update(id: string, dto: any) {
    const artwork = await this.findById(id);
    const { mediaUrls, ...rest } = dto;
    if (rest.originalArtworkId !== undefined) {
      if (artwork.type !== 'PRINT') {
        throw new BadRequestException('Only print editions can be linked to an original artwork');
      }
      if (rest.originalArtworkId !== null) {
        const original = await this.findById(rest.originalArtworkId);
        if (original.type !== 'ORIGINAL') {
          throw new BadRequestException('Print editions can only be linked to original artworks');
        }
      }
    }
    return this.prisma.artwork.update({
      where: { id },
      data: rest,
      include: { artist: true, media: true },
    });
  }

  async remove(id: string) {
    await this.findById(id);
    return this.prisma.artwork.delete({ where: { id } });
  }

  async findById(id: string) {
    const artwork = await this.prisma.artwork.findUnique({ where: { id } });
    if (!artwork) throw new NotFoundException(`Artwork '${id}' not found`);
    return artwork;
  }

  private getTimeLabel(date: Date): string {
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays < 7) return 'this week';
    if (diffDays < 30) return 'this month';
    if (diffDays < 365) return 'this year';
    return 'recently';
  }
}
