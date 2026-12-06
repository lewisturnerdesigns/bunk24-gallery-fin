import {
  Controller, Get, Post, Put, Delete,
  Param, Body, UseGuards, HttpCode, HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiCookieAuth } from '@nestjs/swagger';
import { CollectionService } from './collection.service';
import { CreateCollectionDto } from './dto/create-collection.dto';
import { UpdateCollectionDto } from './dto/update-collection.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@ApiTags('collections')
@Controller('collections')
export class CollectionController {
  constructor(
    private readonly collectionService: CollectionService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  @Get()
  async findAll() {
    const data = await this.collectionService.findAll();
    return { success: true, data };
  }

  @Get(':slug')
  async findOne(@Param('slug') slug: string) {
    const data = await this.collectionService.findBySlug(slug);
    return { success: true, data };
  }

  @Post('admin')
  @UseGuards(JwtAuthGuard)
  @ApiCookieAuth('access_token')
  async create(@Body() dto: CreateCollectionDto) {
    const data = await this.collectionService.create(dto);
    return { success: true, data };
  }

  @Put('admin/:id')
  @UseGuards(JwtAuthGuard)
  @ApiCookieAuth('access_token')
  async update(@Param('id') id: string, @Body() dto: UpdateCollectionDto) {
    const data = await this.collectionService.update(id, dto);
    return { success: true, data };
  }

  @Delete('admin/:id')
  @UseGuards(JwtAuthGuard)
  @ApiCookieAuth('access_token')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string) {
    await this.collectionService.remove(id);
  }
}
