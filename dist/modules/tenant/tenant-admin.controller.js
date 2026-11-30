"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TenantAdminController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const platform_express_1 = require("@nestjs/platform-express");
const tenant_service_1 = require("./tenant.service");
const category_service_1 = require("../category/category.service");
const product_service_1 = require("../product/product.service");
const order_service_1 = require("../order/order.service");
const roles_decorator_1 = require("../../auth/decorators/roles.decorator");
const roles_guard_1 = require("../../auth/guards/roles.guard");
const tenant_scope_guard_1 = require("../../auth/guards/tenant-scope.guard");
const jwt_guard_1 = require("../../auth/guards/jwt.guard");
const create_tenant_dto_1 = require("./dto/create-tenant.dto");
const create_category_dto_1 = require("../category/dto/create-category.dto");
const create_product_dto_1 = require("../product/dto/create-product.dto");
const create_order_dto_1 = require("../order/dto/create-order.dto");
const order_schema_1 = require("../order/schemas/order.schema");
let TenantAdminController = class TenantAdminController {
    constructor(tenantService, categoryService, productService, orderService) {
        this.tenantService = tenantService;
        this.categoryService = categoryService;
        this.productService = productService;
        this.orderService = orderService;
    }
    async getCategories(tenantId) {
        return this.categoryService.findAllByTenant(tenantId);
    }
    async downloadCategoryTemplate(tenantId, res, req) {
        const effectiveTenantId = tenantId || req.user?.tenantId?.toString();
        const buffer = await this.categoryService.generateExcelTemplate(effectiveTenantId);
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename="categories_template.xlsx"');
        return res.end(buffer);
    }
    async importCategoriesExcel(file, queryTenantId, bodyTenantId, req) {
        if (!file || !file.buffer) {
            throw new common_1.BadRequestException('Excel fayl yuklanmadi');
        }
        const effectiveTenantId = queryTenantId || bodyTenantId || req.user?.tenantId?.toString();
        return this.categoryService.importFromExcel(file.buffer, effectiveTenantId);
    }
    async getCategory(id) {
        return this.categoryService.findOne(id);
    }
    async createCategory(dto) {
        return this.categoryService.create(dto);
    }
    async updateCategory(id, dto) {
        return this.categoryService.update(id, dto);
    }
    async deleteCategory(id) {
        return this.categoryService.remove(id);
    }
    async getProducts(tenantId) {
        return this.productService.findAllByTenant(tenantId);
    }
    async downloadProductTemplate(tenantId, res, req) {
        const effectiveTenantId = tenantId || req.user?.tenantId?.toString();
        const buffer = await this.productService.generateProductExcelTemplate(effectiveTenantId);
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename="products_template.xlsx"');
        return res.end(buffer);
    }
    async importProductsExcel(file, queryTenantId, bodyTenantId, req) {
        if (!file || !file.buffer) {
            throw new common_1.BadRequestException('Excel fayl yuklanmadi');
        }
        const effectiveTenantId = queryTenantId || bodyTenantId || req.user?.tenantId?.toString();
        return this.productService.importProductsFromExcel(file.buffer, effectiveTenantId);
    }
    async createProduct(dto) {
        return this.productService.create(dto);
    }
    async applyBulkDiscount(dto) {
        return this.productService.updateBulkDiscount(dto.productIds, dto.discountPercent);
    }
    async updateBulkStock(dto) {
        return this.productService.updateBulkStock(dto.productIds, dto.inStock);
    }
    async getProduct(id) {
        return this.productService.findOne(id);
    }
    async updateProduct(id, dto) {
        return this.productService.update(id, dto);
    }
    async deleteProduct(id) {
        return this.productService.remove(id);
    }
    async getOrders(tenantId, status) {
        return this.orderService.findAllByTenant(tenantId, status);
    }
    async getOrder(id) {
        return this.orderService.findOne(id);
    }
    async updateOrderStatus(id, dto) {
        return this.orderService.updateStatus(id, dto);
    }
    async updateOrderItemStatus(id, productId, status) {
        return this.orderService.updateOrderItemStatus(id, productId, status);
    }
    async getTenantProfile(req) {
        const tenantId = req.user.tenantId;
        return this.tenantService.findOne(tenantId.toString());
    }
    async getSettings(req) {
        const tenantId = req.user.tenantId;
        return this.tenantService.findOne(tenantId.toString());
    }
    async updateSettings(req, dto) {
        const tenantId = req.user.tenantId;
        return this.tenantService.update(tenantId.toString(), dto);
    }
    async syncTelegramGroup(req) {
        const tenantId = req.user.tenantId;
        return this.tenantService.syncTelegramGroup(tenantId.toString());
    }
    async unlinkTelegramGroup(req) {
        const tenantId = req.user.tenantId;
        return this.tenantService.unlinkTelegramGroup(tenantId.toString());
    }
    async testTelegramNotification(req) {
        const tenantId = req.user.tenantId;
        return this.tenantService.testTelegramNotification(tenantId.toString());
    }
    async createCurrencyRate(req, dto) {
        const tenantId = req.user.tenantId;
        return this.tenantService.createCurrencyRate(tenantId.toString(), dto.rate);
    }
    async getCurrencyRateHistory(req) {
        const tenantId = req.user.tenantId;
        return this.tenantService.getCurrencyRateHistory(tenantId.toString());
    }
};
exports.TenantAdminController = TenantAdminController;
__decorate([
    (0, common_1.Get)('categories'),
    (0, swagger_1.ApiTags)('Tenant Admin - Categories'),
    (0, swagger_1.ApiOperation)({ summary: 'Get all categories for the scoped tenant' }),
    __param(0, (0, common_1.Query)('tenantId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TenantAdminController.prototype, "getCategories", null);
__decorate([
    (0, common_1.Get)('categories/export-template'),
    (0, swagger_1.ApiTags)('Tenant Admin - Categories'),
    (0, swagger_1.ApiOperation)({ summary: 'Download categories Excel import template with tenant scope' }),
    __param(0, (0, common_1.Query)('tenantId')),
    __param(1, (0, common_1.Res)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], TenantAdminController.prototype, "downloadCategoryTemplate", null);
__decorate([
    (0, common_1.Post)('categories/import-excel'),
    (0, swagger_1.ApiTags)('Tenant Admin - Categories'),
    (0, swagger_1.ApiOperation)({ summary: 'Bulk import categories from Excel file' }),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file')),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiBody)({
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
    }),
    __param(0, (0, common_1.UploadedFile)()),
    __param(1, (0, common_1.Query)('tenantId')),
    __param(2, (0, common_1.Body)('tenantId')),
    __param(3, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, Object]),
    __metadata("design:returntype", Promise)
], TenantAdminController.prototype, "importCategoriesExcel", null);
__decorate([
    (0, common_1.Get)('categories/:id'),
    (0, swagger_1.ApiTags)('Tenant Admin - Categories'),
    (0, swagger_1.ApiOperation)({ summary: 'Get category by ID' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TenantAdminController.prototype, "getCategory", null);
__decorate([
    (0, common_1.Post)('categories'),
    (0, swagger_1.ApiTags)('Tenant Admin - Categories'),
    (0, swagger_1.ApiOperation)({ summary: 'Create a category' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_category_dto_1.CreateCategoryDto]),
    __metadata("design:returntype", Promise)
], TenantAdminController.prototype, "createCategory", null);
__decorate([
    (0, common_1.Patch)('categories/:id'),
    (0, swagger_1.ApiTags)('Tenant Admin - Categories'),
    (0, swagger_1.ApiOperation)({ summary: 'Update a category' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, create_category_dto_1.UpdateCategoryDto]),
    __metadata("design:returntype", Promise)
], TenantAdminController.prototype, "updateCategory", null);
__decorate([
    (0, common_1.Delete)('categories/:id'),
    (0, swagger_1.ApiTags)('Tenant Admin - Categories'),
    (0, swagger_1.ApiOperation)({ summary: 'Delete a category' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TenantAdminController.prototype, "deleteCategory", null);
__decorate([
    (0, common_1.Get)('products'),
    (0, swagger_1.ApiTags)('Tenant Admin - Products'),
    (0, swagger_1.ApiOperation)({ summary: 'Get all products for the scoped tenant' }),
    __param(0, (0, common_1.Query)('tenantId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TenantAdminController.prototype, "getProducts", null);
__decorate([
    (0, common_1.Get)('products/export-template'),
    (0, swagger_1.ApiTags)('Tenant Admin - Products'),
    (0, swagger_1.ApiOperation)({ summary: 'Download products Excel import template' }),
    __param(0, (0, common_1.Query)('tenantId')),
    __param(1, (0, common_1.Res)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], TenantAdminController.prototype, "downloadProductTemplate", null);
__decorate([
    (0, common_1.Post)('products/import-excel'),
    (0, swagger_1.ApiTags)('Tenant Admin - Products'),
    (0, swagger_1.ApiOperation)({ summary: 'Bulk import products (with optional embedded images) from Excel file' }),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file', {
        limits: { fileSize: 100 * 1024 * 1024 },
    })),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiBody)({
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
    }),
    __param(0, (0, common_1.UploadedFile)()),
    __param(1, (0, common_1.Query)('tenantId')),
    __param(2, (0, common_1.Body)('tenantId')),
    __param(3, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, Object]),
    __metadata("design:returntype", Promise)
], TenantAdminController.prototype, "importProductsExcel", null);
__decorate([
    (0, common_1.Post)('products'),
    (0, swagger_1.ApiTags)('Tenant Admin - Products'),
    (0, swagger_1.ApiOperation)({ summary: 'Create a product' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_product_dto_1.CreateProductDto]),
    __metadata("design:returntype", Promise)
], TenantAdminController.prototype, "createProduct", null);
__decorate([
    (0, common_1.Patch)('products/bulk-discount'),
    (0, swagger_1.ApiTags)('Tenant Admin - Products'),
    (0, swagger_1.ApiOperation)({ summary: 'Apply bulk discount to selected products' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_product_dto_1.BulkDiscountDto]),
    __metadata("design:returntype", Promise)
], TenantAdminController.prototype, "applyBulkDiscount", null);
__decorate([
    (0, common_1.Patch)('products/bulk-stock'),
    (0, swagger_1.ApiTags)('Tenant Admin - Products'),
    (0, swagger_1.ApiOperation)({ summary: 'Apply bulk stock status to selected products' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_product_dto_1.BulkStockDto]),
    __metadata("design:returntype", Promise)
], TenantAdminController.prototype, "updateBulkStock", null);
__decorate([
    (0, common_1.Get)('products/:id'),
    (0, swagger_1.ApiTags)('Tenant Admin - Products'),
    (0, swagger_1.ApiOperation)({ summary: 'Get a product by ID' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TenantAdminController.prototype, "getProduct", null);
__decorate([
    (0, common_1.Patch)('products/:id'),
    (0, swagger_1.ApiTags)('Tenant Admin - Products'),
    (0, swagger_1.ApiOperation)({ summary: 'Update a product' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, create_product_dto_1.UpdateProductDto]),
    __metadata("design:returntype", Promise)
], TenantAdminController.prototype, "updateProduct", null);
__decorate([
    (0, common_1.Delete)('products/:id'),
    (0, swagger_1.ApiTags)('Tenant Admin - Products'),
    (0, swagger_1.ApiOperation)({ summary: 'Delete a product' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TenantAdminController.prototype, "deleteProduct", null);
__decorate([
    (0, common_1.Get)('orders'),
    (0, swagger_1.ApiTags)('Tenant Admin - Orders'),
    (0, swagger_1.ApiOperation)({ summary: 'Get all orders for the scoped tenant' }),
    __param(0, (0, common_1.Query)('tenantId')),
    __param(1, (0, common_1.Query)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], TenantAdminController.prototype, "getOrders", null);
__decorate([
    (0, common_1.Get)('orders/:id'),
    (0, swagger_1.ApiTags)('Tenant Admin - Orders'),
    (0, swagger_1.ApiOperation)({ summary: 'Get order details by ID' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TenantAdminController.prototype, "getOrder", null);
__decorate([
    (0, common_1.Patch)('orders/:id/status'),
    (0, swagger_1.ApiTags)('Tenant Admin - Orders'),
    (0, swagger_1.ApiOperation)({ summary: 'Update order status' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, create_order_dto_1.UpdateOrderStatusDto]),
    __metadata("design:returntype", Promise)
], TenantAdminController.prototype, "updateOrderStatus", null);
__decorate([
    (0, common_1.Patch)('orders/:id/items/:productId/status'),
    (0, swagger_1.ApiTags)('Tenant Admin - Orders'),
    (0, swagger_1.ApiOperation)({ summary: 'Update status of a specific product item in an order' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Param)('productId')),
    __param(2, (0, common_1.Body)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], TenantAdminController.prototype, "updateOrderItemStatus", null);
__decorate([
    (0, common_1.Get)('tenant/profile'),
    (0, roles_decorator_1.Roles)('TENANT_ADMIN', 'CASHIER'),
    (0, swagger_1.ApiTags)('Tenant Admin - Settings'),
    (0, swagger_1.ApiOperation)({ summary: 'Get current tenant profile including sales channel and POS settings' }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], TenantAdminController.prototype, "getTenantProfile", null);
__decorate([
    (0, common_1.Get)('settings'),
    (0, roles_decorator_1.Roles)('TENANT_ADMIN', 'CASHIER'),
    (0, swagger_1.ApiTags)('Tenant Admin - Settings'),
    (0, swagger_1.ApiOperation)({ summary: 'Get current tenant settings including Telegram group status' }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], TenantAdminController.prototype, "getSettings", null);
__decorate([
    (0, common_1.Patch)('settings'),
    (0, swagger_1.ApiTags)('Tenant Admin - Settings'),
    (0, swagger_1.ApiOperation)({ summary: 'Update store settings, bot token, and telegram group' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, create_tenant_dto_1.UpdateTenantDto]),
    __metadata("design:returntype", Promise)
], TenantAdminController.prototype, "updateSettings", null);
__decorate([
    (0, common_1.Post)('settings/telegram/sync-group'),
    (0, swagger_1.ApiTags)('Tenant Admin - Settings'),
    (0, swagger_1.ApiOperation)({ summary: 'Sync and discover Telegram group, refresh webhook and connection' }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], TenantAdminController.prototype, "syncTelegramGroup", null);
__decorate([
    (0, common_1.Delete)('settings/telegram/group'),
    (0, swagger_1.ApiTags)('Tenant Admin - Settings'),
    (0, swagger_1.ApiOperation)({ summary: 'Unlink Telegram group from store' }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], TenantAdminController.prototype, "unlinkTelegramGroup", null);
__decorate([
    (0, common_1.Post)('settings/telegram/test'),
    (0, swagger_1.ApiTags)('Tenant Admin - Settings'),
    (0, swagger_1.ApiOperation)({ summary: 'Send a test notification to connected Telegram group and owner' }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], TenantAdminController.prototype, "testTelegramNotification", null);
__decorate([
    (0, common_1.Post)('settings/currency-rates'),
    (0, swagger_1.ApiTags)('Tenant Admin - Settings'),
    (0, swagger_1.ApiOperation)({ summary: 'Create a new currency exchange rate' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, create_tenant_dto_1.CreateCurrencyRateDto]),
    __metadata("design:returntype", Promise)
], TenantAdminController.prototype, "createCurrencyRate", null);
__decorate([
    (0, common_1.Get)('settings/currency-rates/history'),
    (0, swagger_1.ApiTags)('Tenant Admin - Settings'),
    (0, swagger_1.ApiOperation)({ summary: 'Get currency rate change history' }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], TenantAdminController.prototype, "getCurrencyRateHistory", null);
exports.TenantAdminController = TenantAdminController = __decorate([
    (0, common_1.Controller)('tenant-admin'),
    (0, common_1.UseGuards)(jwt_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard, tenant_scope_guard_1.TenantScopeGuard),
    (0, roles_decorator_1.Roles)('TENANT_ADMIN'),
    __metadata("design:paramtypes", [tenant_service_1.TenantService,
        category_service_1.CategoryService,
        product_service_1.ProductService,
        order_service_1.OrderService])
], TenantAdminController);
//# sourceMappingURL=tenant-admin.controller.js.map