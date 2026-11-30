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
exports.SuperAdminController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const tenant_service_1 = require("./tenant.service");
const create_tenant_dto_1 = require("./dto/create-tenant.dto");
const update_sales_channel_dto_1 = require("./dto/update-sales-channel.dto");
const roles_decorator_1 = require("../../auth/decorators/roles.decorator");
const roles_guard_1 = require("../../auth/guards/roles.guard");
const jwt_guard_1 = require("../../auth/guards/jwt.guard");
let SuperAdminController = class SuperAdminController {
    constructor(tenantService) {
        this.tenantService = tenantService;
    }
    async createTenantWithAdmin(dto) {
        return this.tenantService.createWithAdmin(dto);
    }
    async findAllTenants() {
        return this.tenantService.findAll();
    }
    async getTenantsCards() {
        return this.tenantService.getTenantsWithStats();
    }
    async getTenantDashboard(tenantId, from, to) {
        return this.tenantService.getTenantDashboard(tenantId, from, to);
    }
    async updateStatus(id, status) {
        return this.tenantService.updateStatus(id, status);
    }
    async updateTenant(id, dto) {
        return this.tenantService.updateWithAdmin(id, dto);
    }
    async updateSalesChannel(id, dto) {
        return this.tenantService.updateSalesChannel(id, dto.salesChannelMode);
    }
    async deleteTenant(id) {
        return this.tenantService.remove(id);
    }
};
exports.SuperAdminController = SuperAdminController;
__decorate([
    (0, common_1.Post)('tenants'),
    (0, swagger_1.ApiOperation)({ summary: 'Register a new Tenant and create its TENANT_ADMIN' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_tenant_dto_1.CreateTenantWithAdminDto]),
    __metadata("design:returntype", Promise)
], SuperAdminController.prototype, "createTenantWithAdmin", null);
__decorate([
    (0, common_1.Get)('tenants'),
    (0, swagger_1.ApiOperation)({ summary: 'List all stores/tenants' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], SuperAdminController.prototype, "findAllTenants", null);
__decorate([
    (0, common_1.Get)('tenants/cards'),
    (0, swagger_1.ApiOperation)({ summary: 'Get all tenants with summary stats for card view' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], SuperAdminController.prototype, "getTenantsCards", null);
__decorate([
    (0, common_1.Get)('tenants/:id/dashboard'),
    (0, swagger_1.ApiOperation)({ summary: 'Get detailed dashboard for a specific tenant (super admin view)' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Query)('from')),
    __param(2, (0, common_1.Query)('to')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], SuperAdminController.prototype, "getTenantDashboard", null);
__decorate([
    (0, common_1.Patch)('tenants/:id/status'),
    (0, swagger_1.ApiOperation)({ summary: 'Update tenant subscription status' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], SuperAdminController.prototype, "updateStatus", null);
__decorate([
    (0, common_1.Patch)('tenants/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Update tenant and its admin user details' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, create_tenant_dto_1.UpdateTenantWithAdminDto]),
    __metadata("design:returntype", Promise)
], SuperAdminController.prototype, "updateTenant", null);
__decorate([
    (0, common_1.Put)('tenants/:id/sales-channel'),
    (0, swagger_1.ApiOperation)({ summary: 'Update tenant sales channel mode (pos_only, online_only, hybrid)' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_sales_channel_dto_1.UpdateSalesChannelDto]),
    __metadata("design:returntype", Promise)
], SuperAdminController.prototype, "updateSalesChannel", null);
__decorate([
    (0, common_1.Delete)('tenants/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Delete a tenant' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], SuperAdminController.prototype, "deleteTenant", null);
exports.SuperAdminController = SuperAdminController = __decorate([
    (0, swagger_1.ApiTags)('Super Admin'),
    (0, common_1.Controller)('super-admin'),
    (0, common_1.UseGuards)(jwt_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('SUPER_ADMIN'),
    __metadata("design:paramtypes", [tenant_service_1.TenantService])
], SuperAdminController);
//# sourceMappingURL=super-admin.controller.js.map