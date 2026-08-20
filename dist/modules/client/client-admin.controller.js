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
exports.ClientAdminController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const client_service_1 = require("./client.service");
const roles_decorator_1 = require("../../auth/decorators/roles.decorator");
const roles_guard_1 = require("../../auth/guards/roles.guard");
const tenant_scope_guard_1 = require("../../auth/guards/tenant-scope.guard");
const jwt_guard_1 = require("../../auth/guards/jwt.guard");
const basket_service_1 = require("../basket/basket.service");
let ClientAdminController = class ClientAdminController {
    constructor(clientService, basketService) {
        this.clientService = clientService;
        this.basketService = basketService;
    }
    async getClients(tenantId) {
        return this.clientService.findAllByTenant(tenantId);
    }
    async getClient(tenantId, id) {
        const client = await this.clientService.findOneByTenant(tenantId, id);
        const basket = await this.basketService.getOrCreateBasket(id, tenantId);
        return {
            ...client.toJSON(),
            basket: basket.toJSON(),
        };
    }
    async getClientBasket(tenantId, id) {
        return this.basketService.getOrCreateBasket(id, tenantId);
    }
    async toggleBlock(tenantId, id, isBlocked) {
        return this.clientService.toggleBlock(tenantId, id, isBlocked);
    }
};
exports.ClientAdminController = ClientAdminController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get all clients of the scoped tenant' }),
    __param(0, (0, common_1.Query)('tenantId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ClientAdminController.prototype, "getClients", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get single client details by ID' }),
    __param(0, (0, common_1.Query)('tenantId')),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], ClientAdminController.prototype, "getClient", null);
__decorate([
    (0, common_1.Get)(':id/basket'),
    (0, swagger_1.ApiOperation)({ summary: 'Get client basket by ID (for admin sidebar detailed view)' }),
    __param(0, (0, common_1.Query)('tenantId')),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], ClientAdminController.prototype, "getClientBasket", null);
__decorate([
    (0, common_1.Patch)(':id/block'),
    (0, swagger_1.ApiOperation)({ summary: 'Block or unblock a client' }),
    __param(0, (0, common_1.Query)('tenantId')),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)('isBlocked')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Boolean]),
    __metadata("design:returntype", Promise)
], ClientAdminController.prototype, "toggleBlock", null);
exports.ClientAdminController = ClientAdminController = __decorate([
    (0, swagger_1.ApiTags)('Tenant Admin Clients'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('tenant-admin/clients'),
    (0, common_1.UseGuards)(jwt_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard, tenant_scope_guard_1.TenantScopeGuard),
    (0, roles_decorator_1.Roles)('TENANT_ADMIN'),
    __metadata("design:paramtypes", [client_service_1.ClientService,
        basket_service_1.BasketService])
], ClientAdminController);
//# sourceMappingURL=client-admin.controller.js.map