import {
  Injectable,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';

type CheckoutMode = 'simulated' | 'live_test' | 'live';

export interface CartItem {
  artworkId: string;
  variantId?: string;
  quantity: number;
}

export interface ShippingAddress {
  fullName: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone?: string;
}

export interface CreateOrderInput {
  items: CartItem[];
  customerEmail: string;
  shippingAddress: ShippingAddress;
  paymentMethodId?: string;
}

@Injectable()
export class CheckoutService {
  private stripe: Stripe | null = null;

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {
    const stripeKey = this.config.get<string>('STRIPE_SECRET_KEY');
    if (stripeKey && stripeKey !== 'sk_test_...') {
      this.stripe = new Stripe(stripeKey, { apiVersion: '2025-02-24.acacia' });
    }
  }

  get checkoutMode(): CheckoutMode {
    return (this.config.get<string>('CHECKOUT_MODE') || 'simulated') as CheckoutMode;
  }

  async validateCart(items: CartItem[]) {
    const resolvedItems = await this.resolveCartItems(items);
    return { valid: true, itemCount: resolvedItems.length };
  }

  async createOrder(input: CreateOrderInput) {
    const mode = this.checkoutMode;

    // Validate items exist and are available
    const resolvedItems = await this.resolveCartItems(input.items);
    const subtotalCents = resolvedItems.reduce((sum, i) => sum + i.priceCents * i.quantity, 0);
    const shippingCents = subtotalCents > 0 ? 1500 : 0; // Flat $15 shipping, free when empty (edge case)
    const totalCents = subtotalCents + shippingCents;

    // Generate a human-readable order number
    const orderNumber = this.generateOrderNumber();

    if (mode === 'simulated') {
      // --- SIMULATED MODE: persist draft order, NO payment processing ---
      const order = await this.prisma.order.create({
        data: {
          orderNumber,
          status: 'SIMULATED_HOLD',
          checkoutMode: mode,
          customerEmail: input.customerEmail,
          shippingAddress: input.shippingAddress as any,
          subtotalCents,
          shippingCents,
          totalCents,
          items: {
            create: resolvedItems.map((item) => ({
              artworkId: item.artworkId,
              variantTitle: item.variantTitle,
              quantity: item.quantity,
              priceCents: item.priceCents,
            })),
          },
        },
        include: { items: { include: { artwork: true } } },
      });
      return { order, mode, charged: false };
    }

    if (mode === 'live_test') {
      // --- LIVE TEST MODE: use Stripe test credentials ---
      if (!this.stripe) throw new ForbiddenException('Stripe test keys not configured. Set STRIPE_SECRET_KEY to a test key (sk_test_...) and restart.');
      if (!input.paymentMethodId) throw new BadRequestException('paymentMethodId is required in live_test mode');

      const paymentIntent = await this.stripe.paymentIntents.create({
        amount: totalCents,
        currency: 'usd',
        payment_method: input.paymentMethodId,
        confirm: true,
        return_url: `${this.config.get('FRONTEND_URL')}/order/confirmation`,
        metadata: { orderNumber, mode },
      });

      const order = await this.prisma.order.create({
        data: {
          orderNumber,
          status: 'AWAITING_LIVE_CAPTURE',
          checkoutMode: mode,
          customerEmail: input.customerEmail,
          shippingAddress: input.shippingAddress as any,
          subtotalCents,
          shippingCents,
          totalCents,
          stripePaymentId: paymentIntent.id,
          items: {
            create: resolvedItems.map((item) => ({
              artworkId: item.artworkId,
              variantTitle: item.variantTitle,
              quantity: item.quantity,
              priceCents: item.priceCents,
            })),
          },
        },
        include: { items: { include: { artwork: true } } },
      });
      return { order, mode, charged: true, paymentIntentId: paymentIntent.id };
    }

    if (mode === 'live') {
      // --- LIVE MODE: real charges ---
      if (!this.stripe) throw new ForbiddenException('Stripe live keys not configured. Set STRIPE_SECRET_KEY to a live key (sk_live_...).');
      if (!input.paymentMethodId) throw new BadRequestException('paymentMethodId is required in live mode');

      const paymentIntent = await this.stripe.paymentIntents.create({
        amount: totalCents,
        currency: 'usd',
        payment_method: input.paymentMethodId,
        confirm: true,
        return_url: `${this.config.get('FRONTEND_URL')}/order/confirmation`,
        metadata: { orderNumber, mode },
      });

      const order = await this.prisma.order.create({
        data: {
          orderNumber,
          status: 'PAID',
          checkoutMode: mode,
          customerEmail: input.customerEmail,
          shippingAddress: input.shippingAddress as any,
          subtotalCents,
          shippingCents,
          totalCents,
          stripePaymentId: paymentIntent.id,
          items: {
            create: resolvedItems.map((item) => ({
              artworkId: item.artworkId,
              variantTitle: item.variantTitle,
              quantity: item.quantity,
              priceCents: item.priceCents,
            })),
          },
        },
        include: { items: { include: { artwork: true } } },
      });
      return { order, mode, charged: true, paymentIntentId: paymentIntent.id };
    }

    throw new BadRequestException('Invalid CHECKOUT_MODE');
  }

  private async resolveCartItems(items: CartItem[]) {
    const resolved = [];
    for (const item of items) {
      if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 20) {
        throw new BadRequestException('Each cart quantity must be an integer between 1 and 20');
      }
      const artwork = await this.prisma.artwork.findUnique({
        where: { id: item.artworkId },
        include: { variants: true },
      });
      if (!artwork) throw new BadRequestException(`Artwork ${item.artworkId} not found`);
      if (artwork.status === 'SOLD') throw new BadRequestException(`Artwork "${artwork.title}" is no longer available`);
      if (!artwork.isVisible) throw new BadRequestException(`Artwork ${item.artworkId} is not available`);

      let priceCents: number;
      let variantTitle: string | null = null;

      if (item.variantId) {
        const variant = artwork.variants.find((v) => v.id === item.variantId);
        if (!variant) throw new BadRequestException(`Variant ${item.variantId} not found`);
        if (!variant.available) throw new BadRequestException(`Variant "${variant.title}" is unavailable`);
        priceCents = Math.round(Number(variant.price) * 100);
        variantTitle = variant.title;
      } else {
        if (!artwork.price) throw new BadRequestException(`Artwork "${artwork.title}" has no price set`);
        priceCents = Math.round(Number(artwork.price) * 100);
      }

      resolved.push({ artworkId: artwork.id, variantTitle, quantity: item.quantity, priceCents });
    }
    return resolved;
  }

  private generateOrderNumber(): string {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `BNK-${timestamp}-${random}`;
  }
}
