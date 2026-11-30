import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, Req, Res, UploadedFile, UseInterceptors, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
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

  // 1. Categories CRUD & Excel Tools
  @Get('categories')
  @ApiTags('Tenant Admin - Categories')
  @ApiOperation({ summary: 'Get all categories for the scoped tenant' })
  async getCategories(@Query('tenantId') tenantId: string) {
    return this.categoryService.findAllByTenant(tenantId);
  }

  @Get('categories/export-template')
  @ApiTags('Tenant Admin - Categories')
  @ApiOperation({ summary: 'Download categories Excel import template with tenant scope' })
  async downloadCategoryTemplate(
    @Query('tenantId') tenantId: string,
    @Res() res: Response,
    @Req() req: any,
  ) {
    const effectiveTenantId = tenantId || req.user?.tenantId?.toString();
    const buffer = await this.categoryService.generateExcelTemplate(effectiveTenantId);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="categories_template.xlsx"');
    return res.end(buffer);
  }

  @Post('categories/import-excel')
  @ApiTags('Tenant Admin - Categories')
  @ApiOperation({ summary: 'Bulk import categories from Excel file' })
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
        tenantId: {
          type: 'string',
        },
      },
    },
  })
  async importCategoriesExcel(
    @UploadedFile() file: Express.Multer.File,
    @Query('tenantId') queryTenantId: string,
    @Body('tenantId') bodyTenantId: string,
    @Req() req: any,
  ) {
    if (!file || !file.buffer) {
      throw new BadRequestException('Excel fayl yuklanmadi');
    }
    const effectiveTenantId = queryTenantId || bodyTenantId || req.user?.tenantId?.toString();
    return this.categoryService.importFromExcel(file.buffer, effectiveTenantId);
  }

  @Get('categories/:id')
  @ApiTags('Tenant Admin - Categories')
  @ApiOperation({ summary: 'Get category by ID' })
  async getCategory(@Param('id') id: string) {
    return this.categoryService.findOne(id);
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

  // 2. Products CRUD & Excel Tools
  @Get('products')
  @ApiTags('Tenant Admin - Products')
  @ApiOperation({ summary: 'Get all products for the scoped tenant' })
  async getProducts(@Query('tenantId') tenantId: string) {
    return this.productService.findAllByTenant(tenantId);
  }

  @Get('products/export-template')
  @ApiTags('Tenant Admin - Products')
  @ApiOperation({ summary: 'Download products Excel import template' })
  async downloadProductTemplate(
    @Query('tenantId') tenantId: string,
    @Res() res: Response,
    @Req() req: any,
  ) {
    const effectiveTenantId = tenantId || req.user?.tenantId?.toString();
    const buffer = await this.productService.generateProductExcelTemplate(effectiveTenantId);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="products_template.xlsx"');
    return res.end(buffer);
  }

  @Post('products/import-excel')
  @ApiTags('Tenant Admin - Products')
  @ApiOperation({ summary: 'Bulk import products (with optional embedded images) from Excel file' })
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 100 * 1024 * 1024 }, // 100MB for Excel files with embedded product images
    }),
  )
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
        tenantId: {
          type: 'string',
        },
      },
    },
  })
  async importProductsExcel(
    @UploadedFile() file: Express.Multer.File,
    @Query('tenantId') queryTenantId: string,
    @Body('tenantId') bodyTenantId: string,
    @Req() req: any,
  ) {
    if (!file || !file.buffer) {
      throw new BadRequestException('Excel fayl yuklanmadi');
    }
    const effectiveTenantId = queryTenantId || bodyTenantId || req.user?.tenantId?.toString();
    return this.productService.importProductsFromExcel(file.buffer, effectiveTenantId);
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

  // 4. Settings & Profile
  @Get('tenant/profile')
  @Roles('TENANT_ADMIN', 'CASHIER')
  @ApiTags('Tenant Admin - Settings')
  @ApiOperation({ summary: 'Get current tenant profile including sales channel and POS settings' })
  async getTenantProfile(@Req() req: any) {
    const tenantId = req.user.tenantId;
    return this.tenantService.findOne(tenantId.toString());
  }

  @Get('settings')
  @Roles('TENANT_ADMIN', 'CASHIER')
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
