import { Controller, Get, Query, Param, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { ProductService } from './product.service';

@ApiTags('Storefront - Products')
@Controller('v1/store/products')
export class ProductPublicController {
  constructor(private readonly productService: ProductService) {}

  @Get()
  @ApiOperation({ summary: 'Retrieve and dynamically filter products by tenant, category, price range, search query, and dynamic attributes (Storefront)' })
  @ApiQuery({ name: 'tenantId', required: true, description: 'Tenant ID' })
  @ApiQuery({ name: 'categoryId', required: false, description: 'Optional Category ID to restrict search' })
  @ApiQuery({ name: 'minPrice', required: false, description: 'Optional minimum price' })
  @ApiQuery({ name: 'maxPrice', required: false, description: 'Optional maximum price' })
  @ApiQuery({ name: 'search', required: false, description: 'Optional search text to filter by product title' })
  @ApiQuery({ name: 'page', required: false, description: 'Optional page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, description: 'Optional limit of results per page (default: 10)' })
  @ApiQuery({ name: 'lang', required: false, enum: ['uz', 'ru', 'en'], description: 'Optional language code (default: uz)' })
  async findAll(
    @Query('tenantId') tenantId: string,
    @Query('categoryId') categoryId?: string,
    @Query('minPrice') minPrice?: string,
    @Query('maxPrice') maxPrice?: string,
    @Query('search') search?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('lang') lang?: string,
    @Query() allQueries?: Record<string, string>,
  ) {
    if (!tenantId) {
      throw new BadRequestException('tenantId query parameter is required');
    }

    // Extract dynamic attributes (exclude system parameters, price range, and pagination)
    const { 
      tenantId: _, 
      categoryId: __, 
      minPrice: ___, 
      maxPrice: ____, 
      search: _____, 
      page: ______, 
      limit: _______,
      lang: ________,
      ...filters 
    } = allQueries || {};

    return this.productService.search(
      tenantId,
      categoryId,
      filters,
      minPrice ? Number(minPrice) : undefined,
      maxPrice ? Number(maxPrice) : undefined,
      search,
      page ? Number(page) : undefined,
      limit ? Number(limit) : undefined,
      true, // only return in-stock products
      lang,
    );
  }

  @Get('price-range')
  @ApiOperation({ summary: 'Get min and max product prices for a tenant (Storefront)' })
  @ApiQuery({ name: 'tenantId', required: true, description: 'Tenant ID' })
  @ApiQuery({ name: 'categoryId', required: false, description: 'Optional Category ID' })
  async getPriceRange(
    @Query('tenantId') tenantId: string,
    @Query('categoryId') categoryId?: string,
  ) {
    if (!tenantId) {
      throw new BadRequestException('tenantId query parameter is required');
    }
    return this.productService.getPriceRange(tenantId, categoryId);
  }

  @Get('filters')
  @ApiOperation({ summary: 'Get all available dynamic filters (attributes) for a tenant (Storefront)' })
  @ApiQuery({ name: 'tenantId', required: true, description: 'Tenant ID' })
  @ApiQuery({ name: 'categoryId', required: false, description: 'Optional Category ID' })
  async getFilters(
    @Query('tenantId') tenantId: string,
    @Query('categoryId') categoryId?: string,
  ) {
    if (!tenantId) {
      throw new BadRequestException('tenantId query parameter is required');
    }

    return this.productService.getAvailableFiltersWithCounts(tenantId, categoryId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Retrieve a single product by ID (Storefront)' })
  @ApiQuery({ name: 'lang', required: false, enum: ['uz', 'ru', 'en'], description: 'Optional language code (default: uz)' })
  findOne(@Param('id') id: string, @Query('lang') lang?: string) {
    return this.productService.findOne(id, lang);
  }
}
