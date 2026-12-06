import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { CheckoutService, CreateOrderInput } from './checkout.service';

@ApiTags('checkout')
@Controller('checkout')
export class CheckoutController {
  constructor(private readonly checkoutService: CheckoutService) {}

  @Post('orders')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Create order — behaviour controlled by CHECKOUT_MODE env var',
    description:
      'simulated: persists order with SIMULATED_HOLD status, no payment.\n' +
      'live_test: processes via Stripe test keys.\n' +
      'live: processes via Stripe live keys.',
  })
  async createOrder(@Body() dto: CreateOrderInput) {
    const result = await this.checkoutService.createOrder(dto);
    return {
      success: true,
      data: {
        order: result.order,
        checkoutMode: result.mode,
        charged: result.charged,
        ...(result.paymentIntentId && { paymentIntentId: result.paymentIntentId }),
      },
    };
  }

  @Post('validate-cart')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Validate cart items availability without creating an order' })
  async validateCart(@Body() dto: { items: Array<{ artworkId: string; variantId?: string; quantity: number }> }) {
    const validation = await this.checkoutService.validateCart(dto.items);
    return {
      success: true,
      data: {
        checkoutMode: this.checkoutService.checkoutMode,
        isSimulated: this.checkoutService.checkoutMode === 'simulated',
        ...validation,
      },
    };
  }
}
