import {
  Controller, Post, Get, Patch, Body, Param, Query, UseGuards,
  HttpCode, HttpStatus,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ApiTags, ApiOperation, ApiCookieAuth } from '@nestjs/swagger';
import { SignalService } from './signal.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@ApiTags('signals')
@Controller('signals')
export class SignalController {
  constructor(
    private readonly signalService: SignalService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  // Public rate-limited signal submission (10 per minute per IP)
  @Post()
  @Throttle({ signals: { limit: 10, ttl: 60000 } })
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Submit a customer signal (rate-limited: 10/min)' })
  async create(@Body() dto: { artworkId: string; type: 'SHORTLIST' | 'VIEW' | 'INQUIRY' }) {
    const data = await this.signalService.create(dto);
    return { success: true, data: { id: data.id, status: 'PENDING' } };
  }

  // Public aggregated read (only APPROVED signals)
  @Get()
  @ApiOperation({ summary: 'Get aggregated approved signals (privacy-safe)' })
  async getAggregated(@Query('artworkId') artworkId?: string) {
    const data = await this.signalService.getAggregated(artworkId);
    return { success: true, data };
  }

  // Admin: list all signals with status
  @Get('admin')
  @UseGuards(JwtAuthGuard)
  @ApiCookieAuth('access_token')
  @ApiOperation({ summary: '[Admin] List all signals' })
  async findAll(@Query('page') page = 1, @Query('limit') limit = 50) {
    const data = await this.signalService.findAll(+page, +limit);
    return { success: true, ...data };
  }

  @Patch('admin/:id/status')
  @UseGuards(JwtAuthGuard)
  @ApiCookieAuth('access_token')
  @ApiOperation({ summary: '[Admin] Update signal status (approve/archive)' })
  async updateStatus(
    @Param('id') id: string,
    @Body() body: { status: 'PENDING' | 'APPROVED' | 'ARCHIVED' },
  ) {
    const data = await this.signalService.updateStatus(id, body.status);
    return { success: true, data };
  }
}
