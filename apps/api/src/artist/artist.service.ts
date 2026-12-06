import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateArtistDto } from './dto/create-artist.dto';
import { UpdateArtistDto } from './dto/update-artist.dto';

@Injectable()
export class ArtistService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.artist.findMany({
      orderBy: [{ featuredRank: 'asc' }, { name: 'asc' }],
      include: { _count: { select: { artworks: { where: { isVisible: true, status: { not: 'HIDDEN' } } } } } },
    });
  }

  async findBySlug(slug: string) {
    const artist = await this.prisma.artist.findUnique({
      where: { slug },
      include: {
        artworks: {
          where: { isVisible: true, status: { not: 'HIDDEN' } },
          include: { media: { orderBy: { sortOrder: 'asc' }, take: 1 }, collection: true },
          orderBy: { createdAt: 'desc' },
        },
      },
    });
    if (!artist) throw new NotFoundException(`Artist '${slug}' not found`);
    return artist;
  }

  async create(dto: CreateArtistDto) {
    const existing = await this.prisma.artist.findUnique({ where: { slug: dto.slug } });
    if (existing) throw new ConflictException(`Artist with slug '${dto.slug}' already exists`);
    return this.prisma.artist.create({ data: dto });
  }

  async update(id: string, dto: UpdateArtistDto) {
    await this.findById(id);
    return this.prisma.artist.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.findById(id);
    return this.prisma.artist.delete({ where: { id } });
  }

  async findById(id: string) {
    const artist = await this.prisma.artist.findUnique({ where: { id } });
    if (!artist) throw new NotFoundException(`Artist '${id}' not found`);
    return artist;
  }
}
