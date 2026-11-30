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
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateBannerDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
class UpdateBannerDto {
}
exports.UpdateBannerDto = UpdateBannerDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'ID of the tenant (automatically scoped)',
        required: false,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsMongoId)(),
    __metadata("design:type", String)
], UpdateBannerDto.prototype, "tenantId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'ID of the uploaded banner image',
        required: false,
        example: '507f1f77bcf86cd799439011',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsMongoId)(),
    __metadata("design:type", String)
], UpdateBannerDto.prototype, "imageId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Type of link - product or category',
        enum: ['product', 'category'],
        required: false,
        example: 'category',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(['product', 'category']),
    __metadata("design:type", String)
], UpdateBannerDto.prototype, "linkType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'ID of the linked product or category',
        required: false,
        example: '507f1f77bcf86cd799439012',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsMongoId)(),
    __metadata("design:type", String)
], UpdateBannerDto.prototype, "linkId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Banner title (optional)',
        required: false,
        example: 'Winter Collection',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateBannerDto.prototype, "title", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Banner title in Russian (optional)',
        required: false,
        example: 'Зимняя коллекция',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateBannerDto.prototype, "title_ru", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Banner title in English (optional)',
        required: false,
        example: 'Winter Collection',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateBannerDto.prototype, "title_en", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Banner description (optional)',
        required: false,
        example: 'Check out our new winter collection',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateBannerDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Banner description in Russian (optional)',
        required: false,
        example: 'Познакомьтесь с нашей новой зимней коллекцией',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateBannerDto.prototype, "description_ru", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Banner description in English (optional)',
        required: false,
        example: 'Check out our new winter collection',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateBannerDto.prototype, "description_en", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Whether the banner is active',
        required: false,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], UpdateBannerDto.prototype, "isActive", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Display order (lower numbers appear first)',
        required: false,
        example: 2,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], UpdateBannerDto.prototype, "displayOrder", void 0);
//# sourceMappingURL=update-banner.dto.js.map