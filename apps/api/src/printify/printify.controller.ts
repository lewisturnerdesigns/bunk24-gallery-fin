import { Controller, Post, Get, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiCookieAuth } from '@nestjs/swagger';
import { PrintifyService } from './printify.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@ApiTags('printify')
@Controller('printify')
export class PrintifyController {
  constructor(
    private readonly printifyService: PrintifyService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  @Post('admin/sync')
  @UseGuards(JwtAuthGuard)
  @ApiCookieAuth('access_token')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '[Admin] Manually trigger Printify product sync' })
  async triggerSync() {
    const result = await this.printifyService.sync();
    return { success: true, data: result };
  }

  @Get('admin/status')
  @UseGuards(JwtAuthGuard)
  @ApiCookieAuth('access_token')
  @ApiOperation({ summary: '[Admin] Get last Printify sync status' })
  async getStatus() {
    const data = await this.printifyService.getLastSync();
    return { success: true, data };
  }
}
