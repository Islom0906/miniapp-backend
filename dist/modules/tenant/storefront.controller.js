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
exports.StorefrontController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const tenant_service_1 = require("./tenant.service");
const product_service_1 = require("../product/product.service");
const order_service_1 = require("../order/order.service");
const create_order_dto_1 = require("../order/dto/create-order.dto");
const client_jwt_guard_1 = require("../../auth/guards/client-jwt.guard");
let StorefrontController = class StorefrontController {
    constructor(tenantService, productService, orderService) {
        this.tenantService = tenantService;
        this.productService = productService;
        this.orderService = orderService;
    }
    async init(tenantId) {
        if (!tenantId) {
            throw new common_1.BadRequestException('tenantId query parameter is required');
        }
        const tenant = await this.tenantService.findOne(tenantId);
        if (tenant.subscriptionStatus !== 'ACTIVE') {
            throw new common_1.BadRequestException('Do\'kon faol emas yoki obuna muddati tugagan');
        }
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
        };
    }
    async placeOrder(req, dto) {
        dto.clientId = req.user._id.toString();
        return this.orderService.create(dto);
    }
    async findClientOrders(req, status) {
        const clientId = req.user._id.toString();
        const tenantId = req.user.tenantId.toString();
        return this.orderService.findAllByClient(clientId, { tenantId, status });
    }
    async cancelOrder(id, req) {
        const clientId = req.user._id.toString();
        return this.orderService.cancelOrder(id, clientId);
    }
    async cancelOrderItem(id, productId, req) {
        const clientId = req.user._id.toString();
        return this.orderService.cancelOrderItem(id, productId, clientId);
    }
    async getPopularSearches(tenantId, limit) {
        if (!tenantId) {
            throw new common_1.BadRequestException('tenantId query parameter is required');
        }
        return this.productService.getPopularSearches(tenantId, limit ? Number(limit) : 5);
    }
};
exports.StorefrontController = StorefrontController;
__decorate([
    (0, common_1.Get)('init'),
    (0, swagger_1.ApiTags)('Storefront - Init'),
    (0, swagger_1.ApiOperation)({ summary: 'Retrieve Mini App store config and schemas' }),
    __param(0, (0, common_1.Query)('tenantId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], StorefrontController.prototype, "init", null);
__decorate([
    (0, common_1.Post)('orders'),
    (0, swagger_1.ApiTags)('Storefront - Orders'),
    (0, common_1.UseGuards)(client_jwt_guard_1.ClientJwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Place a new storefront order' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, create_order_dto_1.CreateOrderDto]),
    __metadata("design:returntype", Promise)
], StorefrontController.prototype, "placeOrder", null);
__decorate([
    (0, common_1.Get)('orders'),
    (0, swagger_1.ApiTags)('Storefront - Orders'),
    (0, common_1.UseGuards)(client_jwt_guard_1.ClientJwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Retrieve order history for the authenticated client' }),
    (0, swagger_1.ApiQuery)({ name: 'status', required: false, description: 'Filter by Order Status' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], StorefrontController.prototype, "findClientOrders", null);
__decorate([
    (0, common_1.Patch)('orders/:id/cancel'),
    (0, swagger_1.ApiTags)('Storefront - Orders'),
    (0, common_1.UseGuards)(client_jwt_guard_1.ClientJwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Cancel storefront order (Client)' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], StorefrontController.prototype, "cancelOrder", null);
__decorate([
    (0, common_1.Patch)('orders/:id/items/:productId/cancel'),
    (0, swagger_1.ApiTags)('Storefront - Orders'),
    (0, common_1.UseGuards)(client_jwt_guard_1.ClientJwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Cancel a specific product item in an order (Client)' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Param)('productId')),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], StorefrontController.prototype, "cancelOrderItem", null);
__decorate([
    (0, common_1.Get)('popular-searches'),
    (0, swagger_1.ApiTags)('Storefront - Products'),
    (0, swagger_1.ApiOperation)({ summary: 'Retrieve popular search queries for the tenant (Storefront)' }),
    __param(0, (0, common_1.Query)('tenantId')),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], StorefrontController.prototype, "getPopularSearches", null);
exports.StorefrontController = StorefrontController = __decorate([
    (0, common_1.Controller)('v1/store'),
    __metadata("design:paramtypes", [tenant_service_1.TenantService,
        product_service_1.ProductService,
        order_service_1.OrderService])
], StorefrontController);
//# sourceMappingURL=storefront.controller.js.map