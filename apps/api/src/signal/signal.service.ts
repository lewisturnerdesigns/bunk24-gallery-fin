import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SignalService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: { artworkId: string; type: 'SHORTLIST' | 'VIEW' | 'INQUIRY' }) {
    return this.prisma.customerSignal.create({
      data: { ...dto, status: 'PENDING' },
    });
  }

  async getAggregated(artworkId?: string) {
    // Returns privacy-safe aggregated counts — only APPROVED signals
    if (artworkId) {
      const [inquiryCount, shortlistCount] = await Promise.all([
        this.prisma.customerSignal.count({
          where: { artworkId, type: 'INQUIRY', status: 'APPROVED' },
        }),
        this.prisma.customerSignal.count({
          where: { artworkId, type: 'SHORTLIST', status: 'APPROVED' },
        }),
      ]);
      return [{ artworkId, inquiryCount, shortlistCount }];
    }

    // Aggregate across all artworks
    const signals = await this.prisma.customerSignal.groupBy({
      by: ['artworkId', 'type'],
      where: { status: 'APPROVED' },
      _count: { id: true },
    });

    const map = new Map<string, { inquiryCount: number; shortlistCount: number }>();
    for (const s of signals) {
      if (!map.has(s.artworkId)) map.set(s.artworkId, { inquiryCount: 0, shortlistCount: 0 });
      const entry = map.get(s.artworkId)!;
      if (s.type === 'INQUIRY') entry.inquiryCount = s._count.id;
      if (s.type === 'SHORTLIST') entry.shortlistCount = s._count.id;
    }

    return Array.from(map.entries()).map(([artworkId, counts]) => ({ artworkId, ...counts }));
  }

  async findAll(page = 1, limit = 50) {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.prisma.customerSignal.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { artwork: { select: { title: true, slug: true } } },
      }),
      this.prisma.customerSignal.count(),
    ]);
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async updateStatus(id: string, status: 'PENDING' | 'APPROVED' | 'ARCHIVED') {
    return this.prisma.customerSignal.update({ where: { id }, data: { status } });
  }
}
