import { Controller, Get, Post, Body, Patch, Param, Delete, Query, HttpCode, HttpStatus, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { ProductService } from './product.service';
import { CreateProductDto, UpdateProductDto, BulkDiscountDto } from './dto/create-product.dto';

@ApiTags('Products')
@Controller('products')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Get()
  @ApiOperation({ summary: 'Retrieve and dynamically filter products by tenant, category, price range, search query, and dynamic attributes' })
  @ApiQuery({ name: 'tenantId', required: true, description: 'Tenant ID' })
  @ApiQuery({ name: 'categoryId', required: false, description: 'Optional Category ID to restrict search' })
  @ApiQuery({ name: 'minPrice', required: false, description: 'Optional minimum price' })
  @ApiQuery({ name: 'maxPrice', required: false, description: 'Optional maximum price' })
  @ApiQuery({ name: 'search', required: false, description: 'Optional search text to filter by product title' })
  @ApiQuery({ name: 'page', required: false, description: 'Optional page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, description: 'Optional limit of results per page (default: 10)' })
  async findAll(
    @Query('tenantId') tenantId: string,
    @Query('categoryId') categoryId?: string,
    @Query('minPrice') minPrice?: string,
    @Query('maxPrice') maxPrice?: string,
    @Query('search') search?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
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
    );
  }

  @Post()
  @ApiOperation({ summary: 'Create a new product with custom attributes' })
  @ApiResponse({ status: 201, description: 'Product created successfully.' })
  create(@Body() createProductDto: CreateProductDto) {
    return this.productService.create(createProductDto);
  }

  @Get('price-range')
  @ApiOperation({ summary: 'Get min and max product prices for a tenant' })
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
  @ApiOperation({ summary: 'Get all available dynamic filters (attributes) for a tenant' })
  @ApiQuery({ name: 'tenantId', required: true, description: 'Tenant ID' })
  @ApiQuery({ name: 'categoryId', required: false, description: 'Optional Category ID' })
  async getFilters(
    @Query('tenantId') tenantId: string,
    @Query('categoryId') categoryId?: string,
  ) {
    if (!tenantId) {
      throw new BadRequestException('tenantId query parameter is required');
    }
    return this.productService.getAvailableFilters(tenantId, categoryId);
  }

  @Patch('bulk-discount')
  @ApiOperation({ summary: 'Apply bulk discount to selected products' })
  @ApiResponse({ status: 200, description: 'Bulk discount applied successfully.' })
  applyBulkDiscount(@Body() bulkDiscountDto: BulkDiscountDto) {
    return this.productService.updateBulkDiscount(
      bulkDiscountDto.productIds,
      bulkDiscountDto.discountPercent,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Retrieve a single product by ID' })
  findOne(@Param('id') id: string) {
    return this.productService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a product' })
  update(@Param('id') id: string, @Body() updateProductDto: UpdateProductDto) {
    return this.productService.update(id, updateProductDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a product' })
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.productService.remove(id);
  }
}
