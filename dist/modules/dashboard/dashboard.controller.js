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
exports.DashboardController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const dashboard_service_1 = require("./dashboard.service");
const roles_decorator_1 = require("../../auth/decorators/roles.decorator");
const roles_guard_1 = require("../../auth/guards/roles.guard");
const tenant_scope_guard_1 = require("../../auth/guards/tenant-scope.guard");
const jwt_guard_1 = require("../../auth/guards/jwt.guard");
const update_search_statistic_dto_1 = require("./dto/update-search-statistic.dto");
let DashboardController = class DashboardController {
    constructor(dashboardService) {
        this.dashboardService = dashboardService;
    }
    async getStats(tenantId, from, to) {
        return this.dashboardService.getStats(tenantId, from, to);
    }
    async getPopularSearches(tenantId, limit) {
        return this.dashboardService.getPopularSearches(tenantId, limit ? Number(limit) : 10);
    }
    async getPopularProducts(tenantId, limit) {
        return this.dashboardService.getPopularProducts(tenantId, limit ? Number(limit) : 10);
    }
    async togglePopularSearch(id, tenantId) {
        return this.dashboardService.togglePopularSearch(id, tenantId);
    }
    async updatePopularSearch(id, updateSearchStatisticDto, tenantId) {
        return this.dashboardService.updatePopularSearch(id, tenantId, updateSearchStatisticDto.isActive);
    }
};
exports.DashboardController = DashboardController;
__decorate([
    (0, common_1.Get)('stats'),
    (0, swagger_1.ApiOperation)({ summary: 'Get dashboard statistics for the scoped tenant within a date range' }),
    __param(0, (0, common_1.Query)('tenantId')),
    __param(1, (0, common_1.Query)('from')),
    __param(2, (0, common_1.Query)('to')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], DashboardController.prototype, "getStats", null);
__decorate([
    (0, common_1.Get)('popular-searches'),
    (0, swagger_1.ApiOperation)({ summary: 'Get popular search queries for the scoped tenant' }),
    __param(0, (0, common_1.Query)('tenantId')),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], DashboardController.prototype, "getPopularSearches", null);
__decorate([
    (0, common_1.Get)('popular-products'),
    (0, swagger_1.ApiOperation)({ summary: 'Get popular products (by view count) for the scoped tenant' }),
    __param(0, (0, common_1.Query)('tenantId')),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], DashboardController.prototype, "getPopularProducts", null);
__decorate([
    (0, common_1.Patch)('popular-searches/:id/toggle'),
    (0, swagger_1.ApiOperation)({ summary: 'Toggle popular search query active status' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Query)('tenantId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], DashboardController.prototype, "togglePopularSearch", null);
__decorate([
    (0, common_1.Patch)('popular-searches/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Update popular search query active status' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Query)('tenantId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_search_statistic_dto_1.UpdateSearchStatisticDto, String]),
    __metadata("design:returntype", Promise)
], DashboardController.prototype, "updatePopularSearch", null);
exports.DashboardController = DashboardController = __decorate([
    (0, swagger_1.ApiTags)('Tenant Admin Dashboard'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('tenant-admin/dashboard'),
    (0, common_1.UseGuards)(jwt_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard, tenant_scope_guard_1.TenantScopeGuard),
    (0, roles_decorator_1.Roles)('TENANT_ADMIN'),
    __metadata("design:paramtypes", [dashboard_service_1.DashboardService])
], DashboardController);
//# sourceMappingURL=dashboard.controller.js.map