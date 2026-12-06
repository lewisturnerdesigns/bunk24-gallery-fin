import { Controller, Get, Param, Patch, Body, UseGuards, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiCookieAuth } from '@nestjs/swagger';
import { OrderService } from './order.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@ApiTags('orders')
@Controller('orders')
export class OrderController {
  constructor(
    private readonly orderService: OrderService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  // Public: get own order by number (for confirmation page)
  @Get('confirmation/:orderNumber')
  @ApiOperation({ summary: 'Get order by order number (public, for confirmation page)' })
  async findByNumber(@Param('orderNumber') orderNumber: string) {
    const data = await this.orderService.findByOrderNumber(orderNumber);
    return { success: true, data };
  }

  // Admin: list all orders
  @Get('admin')
  @UseGuards(JwtAuthGuard)
  @ApiCookieAuth('access_token')
  @ApiOperation({ summary: '[Admin] List all orders' })
  async findAll(
    @Query('page') page = 1,
    @Query('limit') limit = 50,
  ) {
    const data = await this.orderService.findAll(+page, +limit);
    return { success: true, ...data };
  }

  @Patch('admin/:id/status')
  @UseGuards(JwtAuthGuard)
  @ApiCookieAuth('access_token')
  @ApiOperation({ summary: '[Admin] Update order status' })
  async updateStatus(
    @Param('id') id: string,
    @Body() body: { status: string },
  ) {
    const data = await this.orderService.updateStatus(id, body.status);
    return { success: true, data };
  }
}
