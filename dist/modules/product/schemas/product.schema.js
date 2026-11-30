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
exports.ProductSchema = exports.Product = exports.CharacteristicSchema = exports.Characteristic = exports.ProductOptionSchema = exports.ProductOption = exports.ProductVariantSchema = exports.ProductVariant = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
let ProductVariant = class ProductVariant {
};
exports.ProductVariant = ProductVariant;
__decorate([
    (0, mongoose_1.Prop)({ type: Number, required: false }),
    __metadata("design:type", Number)
], ProductVariant.prototype, "price", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Number, required: false }),
    __metadata("design:type", Number)
], ProductVariant.prototype, "discount_price", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Number, required: false }),
    __metadata("design:type", Number)
], ProductVariant.prototype, "cost_price", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Boolean, default: true }),
    __metadata("design:type", Boolean)
], ProductVariant.prototype, "inStock", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: false, default: null, trim: true }),
    __metadata("design:type", String)
], ProductVariant.prototype, "barcode", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: false, default: null, trim: true }),
    __metadata("design:type", String)
], ProductVariant.prototype, "sku", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Number, default: 0 }),
    __metadata("design:type", Number)
], ProductVariant.prototype, "stockCount", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Map, of: String, default: {} }),
    __metadata("design:type", Map)
], ProductVariant.prototype, "attributes", void 0);
exports.ProductVariant = ProductVariant = __decorate([
    (0, mongoose_1.Schema)({
        toJSON: {
            virtuals: true,
            transform: (doc, ret) => {
                ret.id = ret._id ? ret._id.toString() : '';
                return ret;
            },
        },
        toObject: { virtuals: true },
    })
], ProductVariant);
exports.ProductVariantSchema = mongoose_1.SchemaFactory.createForClass(ProductVariant);
let ProductOption = class ProductOption {
};
exports.ProductOption = ProductOption;
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], ProductOption.prototype, "name", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: false, default: null }),
    __metadata("design:type", String)
], ProductOption.prototype, "name_ru", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: false, default: null }),
    __metadata("design:type", String)
], ProductOption.prototype, "name_en", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [String], default: [] }),
    __metadata("design:type", Array)
], ProductOption.prototype, "values", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [String], default: [], required: false }),
    __metadata("design:type", Array)
], ProductOption.prototype, "values_ru", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [String], default: [], required: false }),
    __metadata("design:type", Array)
], ProductOption.prototype, "values_en", void 0);
exports.ProductOption = ProductOption = __decorate([
    (0, mongoose_1.Schema)({
        toJSON: {
            virtuals: true,
            transform: (doc, ret) => {
                ret.id = ret._id ? ret._id.toString() : '';
                return ret;
            },
        },
        toObject: { virtuals: true },
    })
], ProductOption);
exports.ProductOptionSchema = mongoose_1.SchemaFactory.createForClass(ProductOption);
let Characteristic = class Characteristic {
};
exports.Characteristic = Characteristic;
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], Characteristic.prototype, "key", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: false, default: null }),
    __metadata("design:type", String)
], Characteristic.prototype, "key_ru", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: false, default: null }),
    __metadata("design:type", String)
], Characteristic.prototype, "key_en", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], Characteristic.prototype, "value", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: false, default: null }),
    __metadata("design:type", String)
], Characteristic.prototype, "value_ru", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: false, default: null }),
    __metadata("design:type", String)
], Characteristic.prototype, "value_en", void 0);
exports.Characteristic = Characteristic = __decorate([
    (0, mongoose_1.Schema)({ _id: false })
], Characteristic);
exports.CharacteristicSchema = mongoose_1.SchemaFactory.createForClass(Characteristic);
let Product = class Product {
};
exports.Product = Product;
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'Tenant', required: true, index: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Product.prototype, "tenantId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'Category', required: true, index: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Product.prototype, "categoryId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [{ type: mongoose_2.Types.ObjectId, ref: 'File' }], default: [] }),
    __metadata("design:type", Array)
], Product.prototype, "imageIds", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], Product.prototype, "title", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: false, default: null }),
    __metadata("design:type", String)
], Product.prototype, "title_ru", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: false, default: null }),
    __metadata("design:type", String)
], Product.prototype, "title_en", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", Number)
], Product.prototype, "price", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Map, of: String, default: {} }),
    __metadata("design:type", Map)
], Product.prototype, "attributes", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: false }),
    __metadata("design:type", String)
], Product.prototype, "text", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: false, default: null }),
    __metadata("design:type", String)
], Product.prototype, "text_ru", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: false, default: null }),
    __metadata("design:type", String)
], Product.prototype, "text_en", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [exports.CharacteristicSchema], default: [] }),
    __metadata("design:type", Array)
], Product.prototype, "characteristics", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [exports.ProductOptionSchema], default: [] }),
    __metadata("design:type", Array)
], Product.prototype, "options", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [exports.ProductVariantSchema], default: [] }),
    __metadata("design:type", Array)
], Product.prototype, "variants", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Boolean, default: false }),
    __metadata("design:type", Boolean)
], Product.prototype, "hasVariantPricing", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Boolean, default: true, index: true }),
    __metadata("design:type", Boolean)
], Product.prototype, "inStock", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Boolean, default: false, index: true }),
    __metadata("design:type", Boolean)
], Product.prototype, "isDeleted", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 0, index: true }),
    __metadata("design:type", Number)
], Product.prototype, "viewsCount", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 0, index: true }),
    __metadata("design:type", Number)
], Product.prototype, "rating", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 0, index: true }),
    __metadata("design:type", Number)
], Product.prototype, "reviewsCount", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 0, index: true }),
    __metadata("design:type", Number)
], Product.prototype, "discount_price", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 0 }),
    __metadata("design:type", Number)
], Product.prototype, "cost_price", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: false, default: null, trim: true }),
    __metadata("design:type", String)
], Product.prototype, "barcode", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: false, default: null, trim: true }),
    __metadata("design:type", String)
], Product.prototype, "sku", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Number, default: 0 }),
    __metadata("design:type", Number)
], Product.prototype, "stockCount", void 0);
exports.Product = Product = __decorate([
    (0, mongoose_1.Schema)({
        timestamps: true,
        toJSON: {
            virtuals: true,
            transform: (doc, ret) => {
                ret.id = ret._id ? ret._id.toString() : '';
                delete ret.__v;
                delete ret.isDeleted;
                if (ret.variants && Array.isArray(ret.variants)) {
                    ret.variants = ret.variants.map((v) => {
                        if (!ret.hasVariantPricing) {
                            v.price = ret.price;
                            v.discount_price = ret.discount_price;
                        }
                        else {
                            v.price = v.price ?? ret.price;
                            v.discount_price = v.discount_price ?? ret.discount_price;
                        }
                        return v;
                    });
                }
                return ret;
            },
        },
        toObject: { virtuals: true },
    })
], Product);
exports.ProductSchema = mongoose_1.SchemaFactory.createForClass(Product);
exports.ProductSchema.index({ tenantId: 1, isDeleted: 1, createdAt: -1 });
exports.ProductSchema.index({ tenantId: 1, isDeleted: 1, categoryId: 1, inStock: 1, price: 1 });
exports.ProductSchema.index({ tenantId: 1, isDeleted: 1, title: 1 });
exports.ProductSchema.index({ tenantId: 1, isDeleted: 1, title_ru: 1 });
exports.ProductSchema.index({ tenantId: 1, isDeleted: 1, title_en: 1 });
exports.ProductSchema.index({ tenantId: 1, categoryId: 1 });
exports.ProductSchema.index({ imageIds: 1 });
exports.ProductSchema.index({ tenantId: 1, barcode: 1 });
exports.ProductSchema.index({ tenantId: 1, 'variants.barcode': 1 });
exports.ProductSchema.index({ tenantId: 1, sku: 1 });
exports.ProductSchema.index({ tenantId: 1, 'variants.sku': 1 });
exports.ProductSchema.index({ 'attributes.$**': 1 });
//# sourceMappingURL=product.schema.js.map