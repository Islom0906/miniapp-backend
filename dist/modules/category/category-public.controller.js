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
exports.CategoryPublicController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const category_service_1 = require("./category.service");
let CategoryPublicController = class CategoryPublicController {
    constructor(categoryService) {
        this.categoryService = categoryService;
    }
    async findAll(tenantId, includeProductCount, lang) {
        if (!tenantId) {
            throw new common_1.BadRequestException('tenantId query parameter is required');
        }
        const withCount = includeProductCount === 'true';
        return this.categoryService.findAllByTenant(tenantId, withCount, lang);
    }
    async findOne(id, lang) {
        return this.categoryService.findOne(id, lang);
    }
};
exports.CategoryPublicController = CategoryPublicController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Retrieve all categories by Tenant ID (Storefront)' }),
    (0, swagger_1.ApiQuery)({ name: 'tenantId', required: true, description: 'Tenant ID' }),
    (0, swagger_1.ApiQuery)({ name: 'includeProductCount', required: false, type: Boolean, description: 'Include product count in each category' }),
    (0, swagger_1.ApiQuery)({ name: 'lang', required: false, enum: ['uz', 'ru', 'en'], description: 'Optional language code (default: uz)' }),
    __param(0, (0, common_1.Query)('tenantId')),
    __param(1, (0, common_1.Query)('includeProductCount')),
    __param(2, (0, common_1.Query)('lang')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], CategoryPublicController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Retrieve a category by ID (including its filters) (Storefront)' }),
    (0, swagger_1.ApiQuery)({ name: 'lang', required: false, enum: ['uz', 'ru', 'en'], description: 'Optional language code (default: uz)' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Query)('lang')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], CategoryPublicController.prototype, "findOne", null);
exports.CategoryPublicController = CategoryPublicController = __decorate([
    (0, swagger_1.ApiTags)('Storefront - Categories'),
    (0, common_1.Controller)('v1/store/categories'),
    __metadata("design:paramtypes", [category_service_1.CategoryService])
], CategoryPublicController);
//# sourceMappingURL=category-public.controller.js.map