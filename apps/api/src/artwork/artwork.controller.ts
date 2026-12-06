import {
  Controller, Get, Post, Put, Delete, Patch,
  Param, Body, Query, UseGuards, HttpCode, HttpStatus,
  DefaultValuePipe, ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiCookieAuth, ApiQuery } from '@nestjs/swagger';
import { ArtworkService, ArtworkFilter } from './artwork.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@ApiTags('artworks')
@Controller('artworks')
export class ArtworkController {
  constructor(
    private readonly artworkService: ArtworkService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'List public artworks (filterable)' })
  @ApiQuery({ name: 'type', required: false, enum: ['ORIGINAL', 'PRINT'] })
  @ApiQuery({ name: 'artistSlug', required: false })
  @ApiQuery({ name: 'collectionSlug', required: false })
  @ApiQuery({ name: 'status', required: false })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  async findAll(
    @Query() query: ArtworkFilter,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(24), ParseIntPipe) limit: number,
  ) {
    const data = await this.artworkService.findAll({ ...query, page, limit });
    return { success: true, ...data };
  }

  @Get('admin/all')
  @UseGuards(JwtAuthGuard)
  @ApiCookieAuth('access_token')
  @ApiOperation({ summary: '[Admin] List all artworks including hidden' })
  async findAllAdmin(
    @Query() query: ArtworkFilter,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(50), ParseIntPipe) limit: number,
  ) {
    const data = await this.artworkService.findAllAdmin({ ...query, page, limit });
    return { success: true, ...data };
  }

  @Get(':slug')
  @ApiOperation({ summary: 'Get artwork by slug' })
  async findOne(@Param('slug') slug: string) {
    const data = await this.artworkService.findBySlug(slug);
    return { success: true, data };
  }

  @Post('admin')
  @UseGuards(JwtAuthGuard)
  @ApiCookieAuth('access_token')
  @ApiOperation({ summary: '[Admin] Create artwork' })
  async create(@Body() dto: any) {
    const data = await this.artworkService.create(dto);
    return { success: true, data };
  }

  @Put('admin/:id')
  @UseGuards(JwtAuthGuard)
  @ApiCookieAuth('access_token')
  @ApiOperation({ summary: '[Admin] Update artwork' })
  async update(@Param('id') id: string, @Body() dto: any) {
    const data = await this.artworkService.update(id, dto);
    return { success: true, data };
  }

  @Patch('admin/:id/visibility')
  @UseGuards(JwtAuthGuard)
  @ApiCookieAuth('access_token')
  @ApiOperation({ summary: '[Admin] Toggle artwork visibility' })
  async toggleVisibility(@Param('id') id: string, @Body() body: { isVisible: boolean }) {
    const data = await this.artworkService.update(id, { isVisible: body.isVisible });
    return { success: true, data };
  }

  @Delete('admin/:id')
  @UseGuards(JwtAuthGuard)
  @ApiCookieAuth('access_token')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: '[Admin] Delete artwork' })
  async remove(@Param('id') id: string) {
    await this.artworkService.remove(id);
  }
}
