import {
  Controller, Get, Post, Put, Delete,
  Param, Body, UseGuards, HttpCode, HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiCookieAuth } from '@nestjs/swagger';
import { ArtistService } from './artist.service';
import { CreateArtistDto } from './dto/create-artist.dto';
import { UpdateArtistDto } from './dto/update-artist.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@ApiTags('artists')
@Controller('artists')
export class ArtistController {
  constructor(
    private readonly artistService: ArtistService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'List all artists' })
  async findAll() {
    const data = await this.artistService.findAll();
    return { success: true, data };
  }

  @Get(':slug')
  @ApiOperation({ summary: 'Get artist by slug' })
  async findOne(@Param('slug') slug: string) {
    const data = await this.artistService.findBySlug(slug);
    return { success: true, data };
  }

  // ─── Admin ────────────────────────────────────────────────────────────────

  @Post('admin')
  @UseGuards(JwtAuthGuard)
  @ApiCookieAuth('access_token')
  @ApiOperation({ summary: '[Admin] Create artist' })
  async create(@Body() dto: CreateArtistDto) {
    const data = await this.artistService.create(dto);
    return { success: true, data };
  }

  @Put('admin/:id')
  @UseGuards(JwtAuthGuard)
  @ApiCookieAuth('access_token')
  @ApiOperation({ summary: '[Admin] Update artist' })
  async update(@Param('id') id: string, @Body() dto: UpdateArtistDto) {
    const data = await this.artistService.update(id, dto);
    return { success: true, data };
  }

  @Delete('admin/:id')
  @UseGuards(JwtAuthGuard)
  @ApiCookieAuth('access_token')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: '[Admin] Delete artist' })
  async remove(@Param('id') id: string) {
    await this.artistService.remove(id);
  }
}
