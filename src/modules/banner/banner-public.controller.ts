import { Controller, Get, Query, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { BannerService } from './banner.service';
import { Types } from 'mongoose';

@ApiTags('Storefront - Banners')
@Controller('v1/store/banners')
export class BannerPublicController {
  constructor(private readonly bannerService: BannerService) {}

  @Get()
  @ApiOperation({
    summary: 'Get active banners for a store (Public endpoint)',
  })
  @ApiResponse({
    status: 200,
    description: 'Returns active banners for the store',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - tenantId required',
  })
  @ApiQuery({
    name: 'tenantId',
    required: true,
    description: 'Store/Tenant ID',
  })
  @ApiQuery({
    name: 'lang',
    required: false,
    enum: ['uz', 'ru', 'en'],
    description: 'Optional language code (default: uz)',
  })
  async getActiveBanners(
    @Query('tenantId') tenantId: string,
    @Query('lang') lang?: string,
  ) {
    if (!tenantId || !Types.ObjectId.isValid(tenantId)) {
      throw new BadRequestException('Valid tenantId is required');
    }

    return this.bannerService.findActive(tenantId, lang);
  }
}
