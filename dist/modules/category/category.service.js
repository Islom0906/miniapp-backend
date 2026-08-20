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
exports.CategoryService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const category_schema_1 = require("./schemas/category.schema");
const product_service_1 = require("../product/product.service");
let CategoryService = class CategoryService {
    constructor(categoryModel, productService) {
        this.categoryModel = categoryModel;
        this.productService = productService;
    }
    async create(createCategoryDto) {
        const { tenantId, image, ...rest } = createCategoryDto;
        const category = new this.categoryModel({
            ...rest,
            tenantId: new mongoose_2.Types.ObjectId(tenantId),
            image: image ? new mongoose_2.Types.ObjectId(image) : null,
        });
        const saved = await category.save();
        return saved.populate('image');
    }
    async findAllByTenant(tenantId, includeProductCount = false) {
        const categories = await this.categoryModel.find({ tenantId: new mongoose_2.Types.ObjectId(tenantId), isDeleted: { $ne: true } })
            .populate('image')
            .exec();
        if (!includeProductCount) {
            return categories;
        }
        const countsMap = await this.productService.getProductCountsByCategory(tenantId);
        return categories.map(cat => {
            const plain = cat.toObject();
            plain.productCount = countsMap[plain._id.toString()] || 0;
            return plain;
        });
    }
    async findOne(id) {
        const category = await this.categoryModel.findOne({ _id: id, isDeleted: { $ne: true } })
            .populate('image')
            .exec();
        if (!category) {
            throw new common_1.NotFoundException(`Category with ID "${id}" not found`);
        }
        return category;
    }
    async update(id, updateCategoryDto) {
        const updateData = { ...updateCategoryDto };
        if (updateCategoryDto.image) {
            updateData.image = new mongoose_2.Types.ObjectId(updateCategoryDto.image);
        }
        else if (updateCategoryDto.image === null) {
            updateData.image = null;
        }
        const category = await this.categoryModel.findOneAndUpdate({ _id: id, isDeleted: { $ne: true } }, { $set: updateData }, { new: true })
            .populate('image')
            .exec();
        if (!category) {
            throw new common_1.NotFoundException(`Category with ID "${id}" not found`);
        }
        return category;
    }
    async remove(id) {
        const result = await this.categoryModel.updateOne({ _id: id, isDeleted: { $ne: true } }, { $set: { isDeleted: true } }).exec();
        if (result.matchedCount === 0) {
            throw new common_1.NotFoundException(`Category with ID "${id}" not found`);
        }
    }
};
exports.CategoryService = CategoryService;
exports.CategoryService = CategoryService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(category_schema_1.Category.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        product_service_1.ProductService])
], CategoryService);
//# sourceMappingURL=category.service.js.map