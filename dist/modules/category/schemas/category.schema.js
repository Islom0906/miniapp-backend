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
exports.CategorySchema = exports.Category = exports.CategoryFilter = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
let CategoryFilter = class CategoryFilter {
};
exports.CategoryFilter = CategoryFilter;
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], CategoryFilter.prototype, "key", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: false, default: null }),
    __metadata("design:type", String)
], CategoryFilter.prototype, "key_ru", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: false, default: null }),
    __metadata("design:type", String)
], CategoryFilter.prototype, "key_en", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [String], default: [] }),
    __metadata("design:type", Array)
], CategoryFilter.prototype, "values", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [String], default: [], required: false }),
    __metadata("design:type", Array)
], CategoryFilter.prototype, "values_ru", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [String], default: [], required: false }),
    __metadata("design:type", Array)
], CategoryFilter.prototype, "values_en", void 0);
exports.CategoryFilter = CategoryFilter = __decorate([
    (0, mongoose_1.Schema)({ _id: false })
], CategoryFilter);
let Category = class Category {
};
exports.Category = Category;
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'Tenant', required: true, index: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Category.prototype, "tenantId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], Category.prototype, "name", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: false, default: null }),
    __metadata("design:type", String)
], Category.prototype, "name_ru", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: false, default: null }),
    __metadata("design:type", String)
], Category.prototype, "name_en", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [CategoryFilter], default: [] }),
    __metadata("design:type", Array)
], Category.prototype, "filters", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'File', required: false, default: null }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Category.prototype, "image", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Boolean, default: false, index: true }),
    __metadata("design:type", Boolean)
], Category.prototype, "isDeleted", void 0);
exports.Category = Category = __decorate([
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
], Category);
exports.CategorySchema = mongoose_1.SchemaFactory.createForClass(Category);
exports.CategorySchema.index({ tenantId: 1, isDeleted: 1, createdAt: -1 });
exports.CategorySchema.index({ image: 1 });
//# sourceMappingURL=category.schema.js.map