import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';

const PRINTIFY_BASE = 'https://api.printify.com/v1';

@Injectable()
export class PrintifyService {
  private readonly logger = new Logger(PrintifyService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  get token(): string | undefined {
    return this.config.get<string>('PRINTIFY_API_TOKEN');
  }

  get shopId(): string | undefined {
    return this.config.get<string>('PRINTIFY_SHOP_ID');
  }

  // 6-hour scheduled cron
  @Cron('0 */6 * * *')
  async scheduledSync() {
    if (!this.token || !this.shopId) {
      this.logger.warn('Printify sync skipped — PRINTIFY_API_TOKEN or PRINTIFY_SHOP_ID not set');
      return;
    }
    this.logger.log('Starting scheduled Printify sync...');
    await this.sync();
  }

  async sync(): Promise<{ itemsSynced: number; errors: string[] }> {
    const syncRecord = await this.prisma.printifySync.create({
      data: { status: 'RUNNING', startedAt: new Date() },
    });

    const errors: string[] = [];
    let itemsSynced = 0;

    if (!this.token || !this.shopId) {
      const errMsg = 'PRINTIFY_API_TOKEN or PRINTIFY_SHOP_ID not configured';
      await this.prisma.printifySync.update({
        where: { id: syncRecord.id },
        data: { status: 'FAILED', completedAt: new Date(), errors: [errMsg] as any },
      });
      return { itemsSynced: 0, errors: [errMsg] };
    }

    try {
      const products = await this.fetchProducts();

      // Find (or create) a default artist for Printify products
      let printArtist = await this.prisma.artist.findFirst({ where: { slug: 'turner' } });
      if (!printArtist) {
        printArtist = await this.prisma.artist.findFirst();
      }
      if (!printArtist) throw new Error('No artist found to assign Printify products to');

      for (const product of products) {
        try {
          await this.upsertProduct(product, printArtist.id);
          itemsSynced++;
        } catch (err: any) {
          errors.push(`Product ${product.id}: ${err.message}`);
          this.logger.error(`Failed to sync product ${product.id}`, err);
        }
      }

      await this.prisma.printifySync.update({
        where: { id: syncRecord.id },
        data: {
          status: errors.length > 0 ? 'FAILED' : 'SUCCESS',
          completedAt: new Date(),
          itemsSynced,
          errors: errors as any,
        },
      });
    } catch (err: any) {
      errors.push(err.message);
      await this.prisma.printifySync.update({
        where: { id: syncRecord.id },
        data: { status: 'FAILED', completedAt: new Date(), errors: errors as any },
      });
    }

    this.logger.log(`Printify sync complete. Synced: ${itemsSynced}, Errors: ${errors.length}`);
    return { itemsSynced, errors };
  }

  private async fetchProducts(): Promise<any[]> {
    const headers = { Authorization: `Bearer ${this.token}` };
    const response = await fetch(`${PRINTIFY_BASE}/shops/${this.shopId}/products.json`, { headers });
    if (!response.ok) {
      throw new Error(`Printify API error: ${response.status} ${await response.text()}`);
    }
    const json = await response.json() as any;
    return json.data || [];
  }

  private async upsertProduct(product: any, artistId: string) {
    const slug = this.slugify(product.title);

    // Check if artwork already exists
    const existing = await this.prisma.artwork.findFirst({
      where: { printifyProductId: product.id },
    });

    const baseData = {
      title: product.title,
      type: 'PRINT' as const,
      artistId,
      description: product.description || null,
      printifyProductId: product.id,
    };

    if (existing) {
      // Preserve isVisible and status (manual admin edits must survive re-sync)
      await this.prisma.artwork.update({
        where: { id: existing.id },
        data: {
          title: baseData.title,
          description: baseData.description,
          // Do NOT overwrite: isVisible, status — admin may have changed these
        },
      });

      // Upsert variants
      await this.syncVariants(existing.id, product.variants || []);
      // Upsert media
      await this.syncMedia(existing.id, product.images || [], product.title);
    } else {
      const artwork = await this.prisma.artwork.create({
        data: {
          ...baseData,
          slug: await this.uniqueSlug(slug),
          status: 'AVAILABLE',
        },
      });
      await this.syncVariants(artwork.id, product.variants || []);
      await this.syncMedia(artwork.id, product.images || [], product.title);
    }
  }

  private async syncVariants(artworkId: string, variants: any[]) {
    for (const v of variants) {
      const existing = await this.prisma.artworkVariant.findFirst({
        where: { artworkId, printifyVariantId: String(v.id) },
      });
      const data = {
        artworkId,
        printifyVariantId: String(v.id),
        title: v.title || 'Default',
        price: (v.price || 0) / 100, // Printify sends cents
        sku: v.sku || null,
        available: v.is_enabled !== false,
      };
      if (existing) {
        await this.prisma.artworkVariant.update({ where: { id: existing.id }, data });
      } else {
        await this.prisma.artworkVariant.create({ data });
      }
    }
  }

  private async syncMedia(artworkId: string, images: any[], title: string) {
    // Only add new images; don't delete existing ones (admin may have reordered)
    const existingUrls = await this.prisma.artworkMedia.findMany({
      where: { artworkId },
      select: { url: true },
    });
    const existingUrlSet = new Set(existingUrls.map((m) => m.url));
    let sortOrder = existingUrls.length;

    for (const img of images) {
      const url = img.src || img.url;
      if (!url || existingUrlSet.has(url)) continue;
      await this.prisma.artworkMedia.create({
        data: { artworkId, url, alt: title, sortOrder: sortOrder++ },
      });
    }
  }

  private slugify(str: string): string {
    return str
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  }

  private async uniqueSlug(base: string): Promise<string> {
    let slug = base;
    let count = 0;
    while (await this.prisma.artwork.findUnique({ where: { slug } })) {
      count++;
      slug = `${base}-${count}`;
    }
    return slug;
  }

  async getLastSync() {
    return this.prisma.printifySync.findFirst({
      orderBy: { startedAt: 'desc' },
    });
  }
}
