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
exports.BannerController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const banner_service_1 = require("./banner.service");
const dto_1 = require("./dto");
const jwt_guard_1 = require("../../auth/guards/jwt.guard");
const roles_guard_1 = require("../../auth/guards/roles.guard");
const tenant_scope_guard_1 = require("../../auth/guards/tenant-scope.guard");
const roles_decorator_1 = require("../../auth/decorators/roles.decorator");
let BannerController = class BannerController {
    constructor(bannerService) {
        this.bannerService = bannerService;
    }
    create(createBannerDto) {
        return this.bannerService.create(createBannerDto);
    }
    findAll(req, tenantId) {
        const activeTenantId = tenantId || req.user.tenantId?.toString();
        return this.bannerService.findAll(activeTenantId);
    }
    findOne(id, req, tenantId) {
        const activeTenantId = tenantId || req.user.tenantId?.toString();
        return this.bannerService.findOne(id, activeTenantId);
    }
    update(id, updateBannerDto, req, tenantId) {
        const activeTenantId = tenantId || req.user.tenantId?.toString();
        return this.bannerService.update(id, updateBannerDto, activeTenantId);
    }
    remove(id, req, tenantId) {
        const activeTenantId = tenantId || req.user.tenantId?.toString();
        return this.bannerService.remove(id, activeTenantId);
    }
    toggleActive(id, req, tenantId) {
        const activeTenantId = tenantId || req.user.tenantId?.toString();
        return this.bannerService.toggleActive(id, activeTenantId);
    }
    reorder(id, dto, req, tenantId) {
        const activeTenantId = tenantId || req.user.tenantId?.toString();
        return this.bannerService.reorder(id, dto.displayOrder, activeTenantId);
    }
};
exports.BannerController = BannerController;
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Create a new banner' }),
    (0, swagger_1.ApiResponse)({
        status: 201,
        description: 'Banner created successfully',
    }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Bad request' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [dto_1.CreateBannerDto]),
    __metadata("design:returntype", void 0)
], BannerController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get all banners for the tenant' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Returns all banners',
    }),
    (0, swagger_1.ApiQuery)({
        name: 'tenantId',
        required: false,
        description: 'Auto-scoped to current user tenant',
    }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('tenantId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], BannerController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get a banner by ID' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Returns the banner',
    }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Banner not found' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Banner ID' }),
    (0, swagger_1.ApiQuery)({
        name: 'tenantId',
        required: false,
        description: 'Auto-scoped to current user tenant',
    }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Query)('tenantId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String]),
    __metadata("design:returntype", void 0)
], BannerController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Update a banner' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Banner updated successfully',
    }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Banner not found' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Banner ID' }),
    (0, swagger_1.ApiQuery)({
        name: 'tenantId',
        required: false,
        description: 'Auto-scoped to current user tenant',
    }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __param(3, (0, common_1.Query)('tenantId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, dto_1.UpdateBannerDto, Object, String]),
    __metadata("design:returntype", void 0)
], BannerController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Delete a banner' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Banner deleted successfully',
    }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Banner not found' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Banner ID' }),
    (0, swagger_1.ApiQuery)({
        name: 'tenantId',
        required: false,
        description: 'Auto-scoped to current user tenant',
    }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Query)('tenantId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String]),
    __metadata("design:returntype", void 0)
], BannerController.prototype, "remove", null);
__decorate([
    (0, common_1.Patch)(':id/toggle-active'),
    (0, swagger_1.ApiOperation)({ summary: 'Toggle banner active status' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Banner status toggled successfully',
    }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Banner not found' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Banner ID' }),
    (0, swagger_1.ApiQuery)({
        name: 'tenantId',
        required: false,
        description: 'Auto-scoped to current user tenant',
    }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Query)('tenantId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String]),
    __metadata("design:returntype", void 0)
], BannerController.prototype, "toggleActive", null);
__decorate([
    (0, common_1.Patch)(':id/reorder'),
    (0, swagger_1.ApiOperation)({ summary: 'Reorder banner display position' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Banner reordered successfully',
    }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Banner not found' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Banner ID' }),
    (0, swagger_1.ApiQuery)({
        name: 'tenantId',
        required: false,
        description: 'Auto-scoped to current user tenant',
    }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __param(3, (0, common_1.Query)('tenantId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, dto_1.ReorderBannerDto, Object, String]),
    __metadata("design:returntype", void 0)
], BannerController.prototype, "reorder", null);
exports.BannerController = BannerController = __decorate([
    (0, swagger_1.ApiTags)('Banners - Tenant Admin'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard, tenant_scope_guard_1.TenantScopeGuard),
    (0, roles_decorator_1.Roles)('TENANT_ADMIN'),
    (0, common_1.Controller)('tenant-admin/banners'),
    __metadata("design:paramtypes", [banner_service_1.BannerService])
], BannerController);
//# sourceMappingURL=banner.controller.js.map