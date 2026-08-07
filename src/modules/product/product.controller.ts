import { Controller, Get, Post, Body, Patch, Param, Delete, Query, HttpCode, HttpStatus, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { ProductService } from './product.service';
import { CreateProductDto, UpdateProductDto } from './dto/create-product.dto';

@ApiTags('Products')
@Controller('products')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Get('search')
  @ApiOperation({ summary: 'Search and dynamically filter products by tenant, category, price range, and dynamic attributes' })
  @ApiQuery({ name: 'tenantId', required: true, description: 'Tenant ID to search under' })
  @ApiQuery({ name: 'categoryId', required: false, description: 'Optional Category ID to restrict search' })
  @ApiQuery({ name: 'minPrice', required: false, description: 'Optional minimum price' })
  @ApiQuery({ name: 'maxPrice', required: false, description: 'Optional maximum price' })
  async search(
    @Query('tenantId') tenantId: string,
    @Query('categoryId') categoryId?: string,
    @Query('minPrice') minPrice?: string,
    @Query('maxPrice') maxPrice?: string,
    @Query() allQueries?: Record<string, string>,
  ) {
    if (!tenantId) {
      throw new BadRequestException('tenantId query parameter is required');
    }

    // Extract dynamic attributes (exclude system parameters and price range)
    const { tenantId: _, categoryId: __, minPrice: ___, maxPrice: ____, ...filters } = allQueries || {};

    return this.productService.search(
      tenantId,
      categoryId,
      filters,
      minPrice ? Number(minPrice) : undefined,
      maxPrice ? Number(maxPrice) : undefined,
    );
  }

  @Post()
  @ApiOperation({ summary: 'Create a new product with custom attributes' })
  @ApiResponse({ status: 201, description: 'Product created successfully.' })
  create(@Body() createProductDto: CreateProductDto) {
    return this.productService.create(createProductDto);
  }

  @Get()
  @ApiOperation({ summary: 'Retrieve products by Tenant ID' })
  @ApiQuery({ name: 'tenantId', required: true, description: 'Tenant ID' })
  findAll(@Query('tenantId') tenantId: string) {
    if (!tenantId) {
      throw new BadRequestException('tenantId query parameter is required');
    }
    return this.productService.findAllByTenant(tenantId);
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
