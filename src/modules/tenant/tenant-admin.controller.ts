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
import { UpdateTenantDto, CreateCurrencyRateDto } from './dto/create-tenant.dto';
import { CreateCategoryDto, UpdateCategoryDto } from '../category/dto/create-category.dto';
import { CreateProductDto, UpdateProductDto, BulkDiscountDto, BulkStockDto } from '../product/dto/create-product.dto';
import { UpdateOrderStatusDto } from '../order/dto/create-order.dto';
import { OrderItemStatus } from '../order/schemas/order.schema';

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
  @ApiTags('Tenant Admin - Categories')
  @ApiOperation({ summary: 'Get all categories for the scoped tenant' })
  async getCategories(@Query('tenantId') tenantId: string) {
    return this.categoryService.findAllByTenant(tenantId);
  }

  @Post('categories')
  @ApiTags('Tenant Admin - Categories')
  @ApiOperation({ summary: 'Create a category' })
  async createCategory(@Body() dto: CreateCategoryDto) {
    return this.categoryService.create(dto);
  }

  @Patch('categories/:id')
  @ApiTags('Tenant Admin - Categories')
  @ApiOperation({ summary: 'Update a category' })
  async updateCategory(@Param('id') id: string, @Body() dto: UpdateCategoryDto) {
    return this.categoryService.update(id, dto);
  }

  @Delete('categories/:id')
  @ApiTags('Tenant Admin - Categories')
  @ApiOperation({ summary: 'Delete a category' })
  async deleteCategory(@Param('id') id: string) {
    return this.categoryService.remove(id);
  }

  // 2. Products CRUD
  @Get('products')
  @ApiTags('Tenant Admin - Products')
  @ApiOperation({ summary: 'Get all products for the scoped tenant' })
  async getProducts(@Query('tenantId') tenantId: string) {
    return this.productService.findAllByTenant(tenantId);
  }

  @Post('products')
  @ApiTags('Tenant Admin - Products')
  @ApiOperation({ summary: 'Create a product' })
  async createProduct(@Body() dto: CreateProductDto) {
    return this.productService.create(dto);
  }

  @Patch('products/bulk-discount')
  @ApiTags('Tenant Admin - Products')
  @ApiOperation({ summary: 'Apply bulk discount to selected products' })
  async applyBulkDiscount(@Body() dto: BulkDiscountDto) {
    return this.productService.updateBulkDiscount(dto.productIds, dto.discountPercent);
  }

  @Patch('products/bulk-stock')
  @ApiTags('Tenant Admin - Products')
  @ApiOperation({ summary: 'Apply bulk stock status to selected products' })
  async updateBulkStock(@Body() dto: BulkStockDto) {
    return this.productService.updateBulkStock(dto.productIds, dto.inStock);
  }

  @Get('products/:id')
  @ApiTags('Tenant Admin - Products')
  @ApiOperation({ summary: 'Get a product by ID' })
  async getProduct(@Param('id') id: string) {
    return this.productService.findOne(id);
  }

  @Patch('products/:id')
  @ApiTags('Tenant Admin - Products')
  @ApiOperation({ summary: 'Update a product' })
  async updateProduct(@Param('id') id: string, @Body() dto: UpdateProductDto) {
    return this.productService.update(id, dto);
  }

  @Delete('products/:id')
  @ApiTags('Tenant Admin - Products')
  @ApiOperation({ summary: 'Delete a product' })
  async deleteProduct(@Param('id') id: string) {
    return this.productService.remove(id);
  }

  // 3. Orders Management
  @Get('orders')
  @ApiTags('Tenant Admin - Orders')
  @ApiOperation({ summary: 'Get all orders for the scoped tenant' })
  async getOrders(
    @Query('tenantId') tenantId: string,
    @Query('status') status?: string,
  ) {
    return this.orderService.findAllByTenant(tenantId, status);
  }

  @Get('orders/:id')
  @ApiTags('Tenant Admin - Orders')
  @ApiOperation({ summary: 'Get order details by ID' })
  async getOrder(@Param('id') id: string) {
    return this.orderService.findOne(id);
  }

  @Patch('orders/:id/status')
  @ApiTags('Tenant Admin - Orders')
  @ApiOperation({ summary: 'Update order status' })
  async updateOrderStatus(
    @Param('id') id: string,
    @Body() dto: UpdateOrderStatusDto,
  ) {
    return this.orderService.updateStatus(id, dto);
  }

  @Patch('orders/:id/items/:productId/status')
  @ApiTags('Tenant Admin - Orders')
  @ApiOperation({ summary: 'Update status of a specific product item in an order' })
  async updateOrderItemStatus(
    @Param('id') id: string,
    @Param('productId') productId: string,
    @Body('status') status: OrderItemStatus,
  ) {
    return this.orderService.updateOrderItemStatus(id, productId, status);
  }

  // 4. Settings
  @Get('settings')
  @ApiTags('Tenant Admin - Settings')
  @ApiOperation({ summary: 'Get current tenant settings including Telegram group status' })
  async getSettings(@Req() req: any) {
    const tenantId = req.user.tenantId;
    return this.tenantService.findOne(tenantId.toString());
  }

  @Patch('settings')
  @ApiTags('Tenant Admin - Settings')
  @ApiOperation({ summary: 'Update store settings, bot token, and telegram group' })
  async updateSettings(@Req() req: any, @Body() dto: UpdateTenantDto) {
    const tenantId = req.user.tenantId;
    return this.tenantService.update(tenantId.toString(), dto);
  }

  @Post('settings/telegram/sync-group')
  @ApiTags('Tenant Admin - Settings')
  @ApiOperation({ summary: 'Sync and discover Telegram group, refresh webhook and connection' })
  async syncTelegramGroup(@Req() req: any) {
    const tenantId = req.user.tenantId;
    return this.tenantService.syncTelegramGroup(tenantId.toString());
  }

  @Delete('settings/telegram/group')
  @ApiTags('Tenant Admin - Settings')
  @ApiOperation({ summary: 'Unlink Telegram group from store' })
  async unlinkTelegramGroup(@Req() req: any) {
    const tenantId = req.user.tenantId;
    return this.tenantService.unlinkTelegramGroup(tenantId.toString());
  }

  @Post('settings/telegram/test')
  @ApiTags('Tenant Admin - Settings')
  @ApiOperation({ summary: 'Send a test notification to connected Telegram group and owner' })
  async testTelegramNotification(@Req() req: any) {
    const tenantId = req.user.tenantId;
    return this.tenantService.testTelegramNotification(tenantId.toString());
  }

  // 5. Currency Rates Settings
  @Post('settings/currency-rates')
  @ApiTags('Tenant Admin - Settings')
  @ApiOperation({ summary: 'Create a new currency exchange rate' })
  async createCurrencyRate(@Req() req: any, @Body() dto: CreateCurrencyRateDto) {
    const tenantId = req.user.tenantId;
    return this.tenantService.createCurrencyRate(tenantId.toString(), dto.rate);
  }

  @Get('settings/currency-rates/history')
  @ApiTags('Tenant Admin - Settings')
  @ApiOperation({ summary: 'Get currency rate change history' })
  async getCurrencyRateHistory(@Req() req: any) {
    const tenantId = req.user.tenantId;
    return this.tenantService.getCurrencyRateHistory(tenantId.toString());
  }
}
