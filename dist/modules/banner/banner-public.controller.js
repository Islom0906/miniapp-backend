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
exports.BannerPublicController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const banner_service_1 = require("./banner.service");
const mongoose_1 = require("mongoose");
let BannerPublicController = class BannerPublicController {
    constructor(bannerService) {
        this.bannerService = bannerService;
    }
    async getActiveBanners(tenantId, lang) {
        if (!tenantId || !mongoose_1.Types.ObjectId.isValid(tenantId)) {
            throw new common_1.BadRequestException('Valid tenantId is required');
        }
        return this.bannerService.findActive(tenantId, lang);
    }
};
exports.BannerPublicController = BannerPublicController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({
        summary: 'Get active banners for a store (Public endpoint)',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Returns active banners for the store',
    }),
    (0, swagger_1.ApiResponse)({
        status: 400,
        description: 'Bad request - tenantId required',
    }),
    (0, swagger_1.ApiQuery)({
        name: 'tenantId',
        required: true,
        description: 'Store/Tenant ID',
    }),
    (0, swagger_1.ApiQuery)({
        name: 'lang',
        required: false,
        enum: ['uz', 'ru', 'en'],
        description: 'Optional language code (default: uz)',
    }),
    __param(0, (0, common_1.Query)('tenantId')),
    __param(1, (0, common_1.Query)('lang')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], BannerPublicController.prototype, "getActiveBanners", null);
exports.BannerPublicController = BannerPublicController = __decorate([
    (0, swagger_1.ApiTags)('Storefront - Banners'),
    (0, common_1.Controller)('v1/store/banners'),
    __metadata("design:paramtypes", [banner_service_1.BannerService])
], BannerPublicController);
//# sourceMappingURL=banner-public.controller.js.map