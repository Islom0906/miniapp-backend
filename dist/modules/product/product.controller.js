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
exports.ProductController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const product_service_1 = require("./product.service");
const create_product_dto_1 = require("./dto/create-product.dto");
let ProductController = class ProductController {
    constructor(productService) {
        this.productService = productService;
    }
    async findAll(tenantId, categoryId, minPrice, maxPrice, search, page, limit, allQueries) {
        if (!tenantId) {
            throw new common_1.BadRequestException('tenantId query parameter is required');
        }
        const { tenantId: _, categoryId: __, minPrice: ___, maxPrice: ____, search: _____, page: ______, limit: _______, ...filters } = allQueries || {};
        return this.productService.search(tenantId, categoryId, filters, minPrice ? Number(minPrice) : undefined, maxPrice ? Number(maxPrice) : undefined, search, page ? Number(page) : undefined, limit ? Number(limit) : undefined);
    }
    create(createProductDto) {
        return this.productService.create(createProductDto);
    }
    async getPriceRange(tenantId, categoryId) {
        if (!tenantId) {
            throw new common_1.BadRequestException('tenantId query parameter is required');
        }
        return this.productService.getPriceRange(tenantId, categoryId);
    }
    async getFilters(tenantId, categoryId) {
        if (!tenantId) {
            throw new common_1.BadRequestException('tenantId query parameter is required');
        }
        return this.productService.getAvailableFilters(tenantId, categoryId);
    }
    applyBulkDiscount(bulkDiscountDto) {
        return this.productService.updateBulkDiscount(bulkDiscountDto.productIds, bulkDiscountDto.discountPercent);
    }
    findOne(id) {
        return this.productService.findOne(id);
    }
    update(id, updateProductDto) {
        return this.productService.update(id, updateProductDto);
    }
    remove(id) {
        return this.productService.remove(id);
    }
};
exports.ProductController = ProductController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Retrieve and dynamically filter products by tenant, category, price range, search query, and dynamic attributes' }),
    (0, swagger_1.ApiQuery)({ name: 'tenantId', required: true, description: 'Tenant ID' }),
    (0, swagger_1.ApiQuery)({ name: 'categoryId', required: false, description: 'Optional Category ID to restrict search' }),
    (0, swagger_1.ApiQuery)({ name: 'minPrice', required: false, description: 'Optional minimum price' }),
    (0, swagger_1.ApiQuery)({ name: 'maxPrice', required: false, description: 'Optional maximum price' }),
    (0, swagger_1.ApiQuery)({ name: 'search', required: false, description: 'Optional search text to filter by product title' }),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, description: 'Optional page number (default: 1)' }),
    (0, swagger_1.ApiQuery)({ name: 'limit', required: false, description: 'Optional limit of results per page (default: 10)' }),
    __param(0, (0, common_1.Query)('tenantId')),
    __param(1, (0, common_1.Query)('categoryId')),
    __param(2, (0, common_1.Query)('minPrice')),
    __param(3, (0, common_1.Query)('maxPrice')),
    __param(4, (0, common_1.Query)('search')),
    __param(5, (0, common_1.Query)('page')),
    __param(6, (0, common_1.Query)('limit')),
    __param(7, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String, String, String, String, Object]),
    __metadata("design:returntype", Promise)
], ProductController.prototype, "findAll", null);
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Create a new product with custom attributes' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Product created successfully.' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_product_dto_1.CreateProductDto]),
    __metadata("design:returntype", void 0)
], ProductController.prototype, "create", null);
__decorate([
    (0, common_1.Get)('price-range'),
    (0, swagger_1.ApiOperation)({ summary: 'Get min and max product prices for a tenant' }),
    (0, swagger_1.ApiQuery)({ name: 'tenantId', required: true, description: 'Tenant ID' }),
    (0, swagger_1.ApiQuery)({ name: 'categoryId', required: false, description: 'Optional Category ID' }),
    __param(0, (0, common_1.Query)('tenantId')),
    __param(1, (0, common_1.Query)('categoryId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], ProductController.prototype, "getPriceRange", null);
__decorate([
    (0, common_1.Get)('filters'),
    (0, swagger_1.ApiOperation)({ summary: 'Get all available dynamic filters (attributes) for a tenant' }),
    (0, swagger_1.ApiQuery)({ name: 'tenantId', required: true, description: 'Tenant ID' }),
    (0, swagger_1.ApiQuery)({ name: 'categoryId', required: false, description: 'Optional Category ID' }),
    __param(0, (0, common_1.Query)('tenantId')),
    __param(1, (0, common_1.Query)('categoryId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], ProductController.prototype, "getFilters", null);
__decorate([
    (0, common_1.Patch)('bulk-discount'),
    (0, swagger_1.ApiOperation)({ summary: 'Apply bulk discount to selected products' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Bulk discount applied successfully.' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_product_dto_1.BulkDiscountDto]),
    __metadata("design:returntype", void 0)
], ProductController.prototype, "applyBulkDiscount", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Retrieve a single product by ID' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ProductController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Update a product' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, create_product_dto_1.UpdateProductDto]),
    __metadata("design:returntype", void 0)
], ProductController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Delete a product' }),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ProductController.prototype, "remove", null);
exports.ProductController = ProductController = __decorate([
    (0, swagger_1.ApiTags)('Products'),
    (0, common_1.Controller)('products'),
    __metadata("design:paramtypes", [product_service_1.ProductService])
], ProductController);
//# sourceMappingURL=product.controller.js.map