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
exports.BulkStockDto = exports.BulkDiscountDto = exports.UpdateProductDto = exports.CreateProductDto = exports.ProductVariantDto = exports.ProductOptionDto = exports.CharacteristicDto = void 0;
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
const swagger_1 = require("@nestjs/swagger");
class CharacteristicDto {
}
exports.CharacteristicDto = CharacteristicDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Characteristic key', example: 'Color' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CharacteristicDto.prototype, "key", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Characteristic key in Russian', example: 'Цвет', required: false }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CharacteristicDto.prototype, "key_ru", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Characteristic key in English', example: 'Color', required: false }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CharacteristicDto.prototype, "key_en", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Characteristic value', example: 'Gold' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CharacteristicDto.prototype, "value", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Characteristic value in Russian', example: 'Золотой', required: false }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CharacteristicDto.prototype, "value_ru", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Characteristic value in English', example: 'Gold', required: false }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CharacteristicDto.prototype, "value_en", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Characteristic ID', required: false }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CharacteristicDto.prototype, "_id", void 0);
class ProductOptionDto {
}
exports.ProductOptionDto = ProductOptionDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Option name', example: 'Color' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], ProductOptionDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Option name in Russian', example: 'Цвет', required: false }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], ProductOptionDto.prototype, "name_ru", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Option name in English', example: 'Color', required: false }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], ProductOptionDto.prototype, "name_en", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Option values', example: ['Gold', 'Silver'] }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsString)({ each: true }),
    (0, class_validator_1.IsNotEmpty)({ each: true }),
    __metadata("design:type", Array)
], ProductOptionDto.prototype, "values", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Option values in Russian', example: ['Золотой', 'Серебряный'], required: false }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsString)({ each: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Array)
], ProductOptionDto.prototype, "values_ru", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Option values in English', example: ['Gold', 'Silver'], required: false }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsString)({ each: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Array)
], ProductOptionDto.prototype, "values_en", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Option ID', required: false }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], ProductOptionDto.prototype, "_id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Option ID string', required: false }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], ProductOptionDto.prototype, "id", void 0);
class ProductVariantDto {
}
exports.ProductVariantDto = ProductVariantDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Price of variant', example: 1200, required: false }),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], ProductVariantDto.prototype, "price", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Discount price of variant', example: 1000, required: false }),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], ProductVariantDto.prototype, "discount_price", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'In stock status of variant', example: true, required: false }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], ProductVariantDto.prototype, "inStock", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Cost price of variant', example: 800, required: false }),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], ProductVariantDto.prototype, "cost_price", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Variant attributes', example: { Color: 'Gold', Storage: '256GB' } }),
    (0, class_validator_1.IsObject)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", Object)
], ProductVariantDto.prototype, "attributes", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Barcode of variant', required: false }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], ProductVariantDto.prototype, "barcode", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'SKU of variant', required: false }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], ProductVariantDto.prototype, "sku", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Stock count of variant', required: false }),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], ProductVariantDto.prototype, "stockCount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Variant ID', required: false }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], ProductVariantDto.prototype, "_id", void 0);
class CreateProductDto {
}
exports.CreateProductDto = CreateProductDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Tenant ID', example: '60d0fe4f5311236168a109ca' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateProductDto.prototype, "tenantId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Category ID', example: '60d0fe4f5311236168a109cb' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateProductDto.prototype, "categoryId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Product title', example: 'iPhone 15 Pro Max' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateProductDto.prototype, "title", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Product title in Russian', example: 'iPhone 15 Pro Max', required: false }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateProductDto.prototype, "title_ru", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Product title in English', example: 'iPhone 15 Pro Max', required: false }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateProductDto.prototype, "title_en", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Price of the product', example: 1200 }),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", Number)
], CreateProductDto.prototype, "price", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'List of Image IDs', example: ['60d0fe4f5311236168a109cc'], required: false, type: [String] }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsString)({ each: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Array)
], CreateProductDto.prototype, "imageIds", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Dynamic key-value attributes matching the category schema',
        example: { RAM: '8GB', Storage: '256GB', Color: 'Natural Titanium' },
        required: false,
    }),
    (0, class_validator_1.IsObject)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Object)
], CreateProductDto.prototype, "attributes", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Detailed product text/description', example: 'The iPhone 15 Pro Max has a titanium design.', required: false }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateProductDto.prototype, "text", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Product text in Russian', example: 'Описание на русском', required: false }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateProductDto.prototype, "text_ru", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Product text in English', example: 'Description in English', required: false }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateProductDto.prototype, "text_en", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Product characteristics as key-value array',
        type: [CharacteristicDto],
        required: false,
        default: [],
    }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => CharacteristicDto),
    __metadata("design:type", Array)
], CreateProductDto.prototype, "characteristics", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Product options',
        type: [ProductOptionDto],
        required: false,
        default: [],
    }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => ProductOptionDto),
    __metadata("design:type", Array)
], CreateProductDto.prototype, "options", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Product variants',
        type: [ProductVariantDto],
        required: false,
        default: [],
    }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => ProductVariantDto),
    __metadata("design:type", Array)
], CreateProductDto.prototype, "variants", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Discount price of the product', example: 1000, required: false }),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], CreateProductDto.prototype, "discount_price", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'In stock status of the product', example: true, required: false }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], CreateProductDto.prototype, "inStock", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Whether variants have their own prices', example: false, required: false }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], CreateProductDto.prototype, "hasVariantPricing", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Cost price of the product', example: 800, required: false }),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], CreateProductDto.prototype, "cost_price", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Barcode of the product', required: false }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateProductDto.prototype, "barcode", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'SKU of the product', required: false }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateProductDto.prototype, "sku", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Stock count of the product', required: false }),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], CreateProductDto.prototype, "stockCount", void 0);
class UpdateProductDto {
}
exports.UpdateProductDto = UpdateProductDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Tenant ID', example: '60d0fe4f5311236168a109ca', required: false }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateProductDto.prototype, "tenantId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Category ID', example: '60d0fe4f5311236168a109cb', required: false }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateProductDto.prototype, "categoryId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Product title', example: 'iPhone 15 Pro Max', required: false }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateProductDto.prototype, "title", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Product title in Russian', example: 'iPhone 15 Pro Max', required: false }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateProductDto.prototype, "title_ru", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Product title in English', example: 'iPhone 15 Pro Max', required: false }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateProductDto.prototype, "title_en", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Price of the product', example: 1200, required: false }),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], UpdateProductDto.prototype, "price", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'List of Image IDs', example: ['60d0fe4f5311236168a109cc'], required: false, type: [String] }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsString)({ each: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Array)
], UpdateProductDto.prototype, "imageIds", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Dynamic key-value attributes matching the category schema',
        example: { RAM: '16GB', Storage: '512GB' },
        required: false,
    }),
    (0, class_validator_1.IsObject)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Object)
], UpdateProductDto.prototype, "attributes", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Detailed product text/description', example: 'The iPhone 15 Pro Max has a titanium design.', required: false }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateProductDto.prototype, "text", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Product text in Russian', example: 'Описание на русском', required: false }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateProductDto.prototype, "text_ru", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Product text in English', example: 'Description in English', required: false }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateProductDto.prototype, "text_en", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Product characteristics as key-value array',
        type: [CharacteristicDto],
        required: false,
        default: [],
    }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => CharacteristicDto),
    __metadata("design:type", Array)
], UpdateProductDto.prototype, "characteristics", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Product options',
        type: [ProductOptionDto],
        required: false,
        default: [],
    }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => ProductOptionDto),
    __metadata("design:type", Array)
], UpdateProductDto.prototype, "options", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Product variants',
        type: [ProductVariantDto],
        required: false,
        default: [],
    }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => ProductVariantDto),
    __metadata("design:type", Array)
], UpdateProductDto.prototype, "variants", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Discount price of the product', example: 1000, required: false }),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], UpdateProductDto.prototype, "discount_price", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'In stock status of the product', example: true, required: false }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], UpdateProductDto.prototype, "inStock", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Whether variants have their own prices', example: false, required: false }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], UpdateProductDto.prototype, "hasVariantPricing", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Cost price of the product', example: 800, required: false }),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], UpdateProductDto.prototype, "cost_price", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Barcode of the product', required: false }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateProductDto.prototype, "barcode", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'SKU of the product', required: false }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateProductDto.prototype, "sku", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Stock count of the product', required: false }),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], UpdateProductDto.prototype, "stockCount", void 0);
class BulkDiscountDto {
}
exports.BulkDiscountDto = BulkDiscountDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'List of Product IDs to apply discount to', example: ['60d0fe4f5311236168a109ca'] }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsString)({ each: true }),
    (0, class_validator_1.IsNotEmpty)({ each: true }),
    __metadata("design:type", Array)
], BulkDiscountDto.prototype, "productIds", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Discount percentage to apply (0-100)', example: 5 }),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(100),
    __metadata("design:type", Number)
], BulkDiscountDto.prototype, "discountPercent", void 0);
class BulkStockDto {
}
exports.BulkStockDto = BulkStockDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'List of Product IDs to update stock status for', example: ['60d0fe4f5311236168a109ca'] }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsString)({ each: true }),
    (0, class_validator_1.IsNotEmpty)({ each: true }),
    __metadata("design:type", Array)
], BulkStockDto.prototype, "productIds", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'In stock status', example: true }),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", Boolean)
], BulkStockDto.prototype, "inStock", void 0);
//# sourceMappingURL=create-product.dto.js.map