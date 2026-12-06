import { Controller, Post, Get, Patch, Body, Param, Query, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiCookieAuth } from '@nestjs/swagger';
import { InquiryService } from './inquiry.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { IsString, IsEmail, IsOptional } from 'class-validator';

class CreateInquiryDto {
  @IsOptional() @IsString() artworkId?: string;
  @IsString() name: string;
  @IsEmail() email: string;
  @IsString() message: string;
}

@ApiTags('inquiries')
@Controller('inquiries')
export class InquiryController {
  constructor(
    private readonly inquiryService: InquiryService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Submit a collector inquiry' })
  async create(@Body() dto: CreateInquiryDto) {
    const data = await this.inquiryService.create(dto);
    return { success: true, data };
  }

  @Get('admin')
  @UseGuards(JwtAuthGuard)
  @ApiCookieAuth('access_token')
  @ApiOperation({ summary: '[Admin] List all inquiries' })
  async findAll(@Query('page') page = 1, @Query('limit') limit = 50) {
    const data = await this.inquiryService.findAll(+page, +limit);
    return { success: true, ...data };
  }

  @Patch('admin/:id/status')
  @UseGuards(JwtAuthGuard)
  @ApiCookieAuth('access_token')
  @ApiOperation({ summary: '[Admin] Update inquiry status' })
  async updateStatus(
    @Param('id') id: string,
    @Body() body: { status: 'OPEN' | 'RESPONDED' | 'CLOSED' },
  ) {
    const data = await this.inquiryService.updateStatus(id, body.status);
    return { success: true, data };
  }
}
