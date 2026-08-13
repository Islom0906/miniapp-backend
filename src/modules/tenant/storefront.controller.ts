import { Controller, Get, Post, Body, Query, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { TenantService } from './tenant.service';
import { CategoryService } from '../category/category.service';
import { ProductService } from '../product/product.service';
import { OrderService } from '../order/order.service';
import { CreateOrderDto } from '../order/dto/create-order.dto';

@ApiTags('Storefront')
@Controller('v1/store')
export class StorefrontController {
  constructor(
    private readonly tenantService: TenantService,
    private readonly categoryService: CategoryService,
    private readonly productService: ProductService,
    private readonly orderService: OrderService,
  ) {}

  @Get('init')
  @ApiOperation({ summary: 'Retrieve Mini App store config, categories, and schemas' })
  async init(@Query('tenantId') tenantId: string) {
    if (!tenantId) {
      throw new BadRequestException('tenantId query parameter is required');
    }

    const tenant = await this.tenantService.findOne(tenantId);
    if (tenant.subscriptionStatus !== 'ACTIVE') {
      throw new BadRequestException('Do\'kon faol emas yoki obuna muddati tugagan');
    }

    const categories = await this.categoryService.findAllByTenant(tenantId);

    return {
      tenant: {
        id: tenant._id,
        name: tenant.name,
        logo: tenant.logo || null,
        botUsername: tenant.botUsername,
        subscriptionStatus: tenant.subscriptionStatus,
        about: tenant.about || null,
        advantages: tenant.advantages || [],
        phone: tenant.phone || null,
        instagram: tenant.instagram || null,
        telegram: tenant.telegram || null,
        facebook: tenant.facebook || null,
        tiktok: tenant.tiktok || null,
        youtube: tenant.youtube || null,
      },
      categories,
    };
  }

  @Get('products/search')
  @ApiOperation({ summary: 'Search and dynamically filter products by attributes, title, and price range' })
  async searchProducts(
    @Query('tenantId') tenantId: string,
    @Query('categoryId') categoryId?: string,
    @Query('minPrice') minPrice?: string,
    @Query('maxPrice') maxPrice?: string,
    @Query('search') search?: string,
    @Query() allQueries?: Record<string, string>,
  ) {
    if (!tenantId) {
      throw new BadRequestException('tenantId query parameter is required');
    }

    // Extract dynamic filters (exclude system fields and price range)
    const { tenantId: _, categoryId: __, minPrice: ___, maxPrice: ____, search: _____, ...filters } = allQueries || {};

    return this.productService.search(
      tenantId,
      categoryId,
      filters,
      minPrice ? Number(minPrice) : undefined,
      maxPrice ? Number(maxPrice) : undefined,
      search,
    );
  }

  @Post('orders')
  @ApiOperation({ summary: 'Place a new storefront order' })
  async placeOrder(@Body() dto: CreateOrderDto) {
    return this.orderService.create(dto);
  }

  @Get('popular-searches')
  @ApiOperation({ summary: 'Retrieve popular search queries for the tenant (Storefront)' })
  async getPopularSearches(
    @Query('tenantId') tenantId: string,
    @Query('limit') limit?: string,
  ) {
    if (!tenantId) {
      throw new BadRequestException('tenantId query parameter is required');
    }
    return this.productService.getPopularSearches(tenantId, limit ? Number(limit) : 5);
  }
}
