import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCollectionDto } from './dto/create-collection.dto';
import { UpdateCollectionDto } from './dto/update-collection.dto';

@Injectable()
export class CollectionService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.collection.findMany({
      orderBy: { title: 'asc' },
      include: { _count: { select: { artworks: { where: { isVisible: true } } } } },
    });
  }

  async findBySlug(slug: string) {
    const collection = await this.prisma.collection.findUnique({
      where: { slug },
      include: {
        artworks: {
          where: { isVisible: true, status: { not: 'HIDDEN' } },
          include: { media: { orderBy: { sortOrder: 'asc' }, take: 1 }, artist: true },
          orderBy: { createdAt: 'desc' },
        },
      },
    });
    if (!collection) throw new NotFoundException(`Collection '${slug}' not found`);
    return collection;
  }

  async create(dto: CreateCollectionDto) {
    const existing = await this.prisma.collection.findUnique({ where: { slug: dto.slug } });
    if (existing) throw new ConflictException(`Collection with slug '${dto.slug}' already exists`);
    return this.prisma.collection.create({ data: dto });
  }

  async update(id: string, dto: UpdateCollectionDto) {
    await this.findById(id);
    return this.prisma.collection.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.findById(id);
    return this.prisma.collection.delete({ where: { id } });
  }

  async findById(id: string) {
    const c = await this.prisma.collection.findUnique({ where: { id } });
    if (!c) throw new NotFoundException(`Collection '${id}' not found`);
    return c;
  }
}
