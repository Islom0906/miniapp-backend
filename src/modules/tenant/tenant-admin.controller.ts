import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { TenantService } from './tenant.service';
import { CategoryService } from '../category/category.service';
import { ProductService } from '../product/product.service';
import { OrderService } from '../order/order.service';
import { Roles } from '../../auth/decorators/roles.decorator';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { TenantScopeGuard } from '../../auth/guards/tenant-scope.guard';
import { JwtAuthGuard } from '../../auth/guards/jwt.guard';
import { UpdateTenantDto } from './dto/create-tenant.dto';
import { CreateCategoryDto, UpdateCategoryDto } from '../category/dto/create-category.dto';
import { CreateProductDto, UpdateProductDto, BulkDiscountDto } from '../product/dto/create-product.dto';

@ApiTags('Tenant Admin')
@Controller('tenant-admin')
@UseGuards(JwtAuthGuard, RolesGuard, TenantScopeGuard)
@Roles('TENANT_ADMIN')
export class TenantAdminController {
  constructor(
    private readonly tenantService: TenantService,
    private readonly categoryService: CategoryService,
    private readonly productService: ProductService,
    private readonly orderService: OrderService,
  ) {}

  // 1. Categories CRUD
  @Get('categories')
  @ApiOperation({ summary: 'Get all categories for the scoped tenant' })
  async getCategories(@Query('tenantId') tenantId: string) {
    return this.categoryService.findAllByTenant(tenantId);
  }

  @Post('categories')
  @ApiOperation({ summary: 'Create a category' })
  async createCategory(@Body() dto: CreateCategoryDto) {
    return this.categoryService.create(dto);
  }

  @Patch('categories/:id')
  @ApiOperation({ summary: 'Update a category' })
  async updateCategory(@Param('id') id: string, @Body() dto: UpdateCategoryDto) {
    return this.categoryService.update(id, dto);
  }

  @Delete('categories/:id')
  @ApiOperation({ summary: 'Delete a category' })
  async deleteCategory(@Param('id') id: string) {
    return this.categoryService.remove(id);
  }

  // 2. Products CRUD
  @Get('products')
  @ApiOperation({ summary: 'Get all products for the scoped tenant' })
  async getProducts(@Query('tenantId') tenantId: string) {
    return this.productService.findAllByTenant(tenantId);
  }

  @Post('products')
  @ApiOperation({ summary: 'Create a product' })
  async createProduct(@Body() dto: CreateProductDto) {
    return this.productService.create(dto);
  }

  @Patch('products/bulk-discount')
  @ApiOperation({ summary: 'Apply bulk discount to selected products' })
  async applyBulkDiscount(@Body() dto: BulkDiscountDto) {
    return this.productService.updateBulkDiscount(dto.productIds, dto.discountPercent);
  }

  @Patch('products/:id')
  @ApiOperation({ summary: 'Update a product' })
  async updateProduct(@Param('id') id: string, @Body() dto: UpdateProductDto) {
    return this.productService.update(id, dto);
  }

  @Delete('products/:id')
  @ApiOperation({ summary: 'Delete a product' })
  async deleteProduct(@Param('id') id: string) {
    return this.productService.remove(id);
  }

  // 3. Orders Management
  @Get('orders')
  @ApiOperation({ summary: 'Get all orders for the scoped tenant' })
  async getOrders(@Query('tenantId') tenantId: string) {
    return this.orderService.findAllByTenant(tenantId);
  }

  @Patch('orders/:id/status')
  @ApiOperation({ summary: 'Update order status' })
  async updateOrderStatus(
    @Param('id') id: string,
    @Body('status') status: any,
  ) {
    return this.orderService.updateStatus(id, { status });
  }

  // 4. Settings
  @Patch('settings')
  @ApiOperation({ summary: 'Update Bot Token and re-configure Telegram Menu Button' })
  async updateSettings(@Req() req: any, @Body() dto: UpdateTenantDto) {
    const tenantId = req.user.tenantId;
    return this.tenantService.update(tenantId.toString(), dto);
  }
}
