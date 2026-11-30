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
exports.BannerSchema = exports.Banner = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const swagger_1 = require("@nestjs/swagger");
let Banner = class Banner {
};
exports.Banner = Banner;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'ID of the tenant (store)',
        type: String,
    }),
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'Tenant', required: true, index: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Banner.prototype, "tenantId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'ID of the uploaded banner image',
        type: String,
    }),
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'File', required: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Banner.prototype, "imageId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Type of link - product or category',
        enum: ['product', 'category'],
    }),
    (0, mongoose_1.Prop)({
        type: String,
        enum: ['product', 'category'],
        required: true,
    }),
    __metadata("design:type", String)
], Banner.prototype, "linkType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'ID of the linked product or category',
        type: String,
    }),
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, required: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Banner.prototype, "linkId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Banner title (optional)',
        required: false,
    }),
    (0, mongoose_1.Prop)({ type: String }),
    __metadata("design:type", String)
], Banner.prototype, "title", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Banner title in Russian (optional)',
        required: false,
    }),
    (0, mongoose_1.Prop)({ type: String, required: false, default: null }),
    __metadata("design:type", String)
], Banner.prototype, "title_ru", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Banner title in English (optional)',
        required: false,
    }),
    (0, mongoose_1.Prop)({ type: String, required: false, default: null }),
    __metadata("design:type", String)
], Banner.prototype, "title_en", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Banner description (optional)',
        required: false,
    }),
    (0, mongoose_1.Prop)({ type: String }),
    __metadata("design:type", String)
], Banner.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Banner description in Russian (optional)',
        required: false,
    }),
    (0, mongoose_1.Prop)({ type: String, required: false, default: null }),
    __metadata("design:type", String)
], Banner.prototype, "description_ru", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Banner description in English (optional)',
        required: false,
    }),
    (0, mongoose_1.Prop)({ type: String, required: false, default: null }),
    __metadata("design:type", String)
], Banner.prototype, "description_en", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Whether the banner is active',
        default: true,
    }),
    (0, mongoose_1.Prop)({ type: Boolean, default: true }),
    __metadata("design:type", Boolean)
], Banner.prototype, "isActive", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Display order (lower numbers appear first)',
        default: 0,
    }),
    (0, mongoose_1.Prop)({ type: Number, default: 0 }),
    __metadata("design:type", Number)
], Banner.prototype, "displayOrder", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Boolean, default: false, index: true }),
    __metadata("design:type", Boolean)
], Banner.prototype, "isDeleted", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Creation timestamp' }),
    __metadata("design:type", Date)
], Banner.prototype, "createdAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Last update timestamp' }),
    __metadata("design:type", Date)
], Banner.prototype, "updatedAt", void 0);
exports.Banner = Banner = __decorate([
    (0, mongoose_1.Schema)({
        timestamps: true,
        toJSON: {
            virtuals: true,
            transform: (doc, ret) => {
                ret.id = ret._id ? ret._id.toString() : '';
                delete ret.__v;
                delete ret.isDeleted;
                return ret;
            },
        },
        toObject: { virtuals: true },
    })
], Banner);
exports.BannerSchema = mongoose_1.SchemaFactory.createForClass(Banner);
exports.BannerSchema.index({ tenantId: 1, isActive: 1, displayOrder: 1 });
exports.BannerSchema.index({ tenantId: 1, isDeleted: 1, isActive: 1, displayOrder: 1 });
exports.BannerSchema.index({ tenantId: 1, linkType: 1, linkId: 1 });
exports.BannerSchema.index({ imageId: 1 });
//# sourceMappingURL=banner.schema.js.map