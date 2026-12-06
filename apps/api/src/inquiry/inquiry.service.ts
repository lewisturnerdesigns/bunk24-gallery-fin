import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class InquiryService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: { artworkId?: string; name: string; email: string; message: string }) {
    return this.prisma.inquiry.create({ data: dto });
  }

  async findAll(page = 1, limit = 50) {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.prisma.inquiry.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { artwork: { select: { title: true, slug: true } } },
      }),
      this.prisma.inquiry.count(),
    ]);
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async updateStatus(id: string, status: 'OPEN' | 'RESPONDED' | 'CLOSED') {
    return this.prisma.inquiry.update({ where: { id }, data: { status } });
  }
}
