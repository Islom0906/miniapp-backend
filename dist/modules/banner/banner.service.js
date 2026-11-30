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
exports.BannerService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const banner_schema_1 = require("./schemas/banner.schema");
const product_schema_1 = require("../product/schemas/product.schema");
const category_schema_1 = require("../category/schemas/category.schema");
const multilingual_projection_util_1 = require("../../common/utils/multilingual-projection.util");
let BannerService = class BannerService {
    constructor(bannerModel, productModel, categoryModel) {
        this.bannerModel = bannerModel;
        this.productModel = productModel;
        this.categoryModel = categoryModel;
    }
    async create(createBannerDto) {
        if (!createBannerDto.linkType || !createBannerDto.linkId) {
            throw new common_1.BadRequestException('Both linkType and linkId are required');
        }
        const createdBanner = new this.bannerModel(createBannerDto);
        return createdBanner.save();
    }
    async enrichBanners(banners) {
        if (!banners || banners.length === 0)
            return [];
        const productIds = [];
        const categoryIds = [];
        banners.forEach((banner) => {
            if (banner.linkType === 'product' && banner.linkId && mongoose_2.Types.ObjectId.isValid(banner.linkId)) {
                productIds.push(new mongoose_2.Types.ObjectId(banner.linkId));
            }
            else if (banner.linkType === 'category' && banner.linkId && mongoose_2.Types.ObjectId.isValid(banner.linkId)) {
                categoryIds.push(new mongoose_2.Types.ObjectId(banner.linkId));
            }
        });
        const [products, categories] = await Promise.all([
            productIds.length > 0
                ? this.productModel.find({ _id: { $in: productIds } }).select('title price categoryId').lean().exec()
                : [],
            categoryIds.length > 0
                ? this.categoryModel.find({ _id: { $in: categoryIds } }).select('name').lean().exec()
                : [],
        ]);
        const productMap = new Map(products.map((p) => [p._id.toString(), p]));
        const categoryMap = new Map(categories.map((c) => [c._id.toString(), c]));
        return banners.map((banner) => {
            const enriched = { ...banner };
            if (banner.linkType === 'product') {
                enriched.link = `/products/${banner.linkId}`;
                enriched.linkedProduct = productMap.get(banner.linkId?.toString()) || null;
            }
            else if (banner.linkType === 'category') {
                enriched.link = `/categories/${banner.linkId}`;
                enriched.linkedCategory = categoryMap.get(banner.linkId?.toString()) || null;
            }
            return enriched;
        });
    }
    async findAll(tenantId) {
        if (!mongoose_2.Types.ObjectId.isValid(tenantId)) {
            throw new common_1.BadRequestException('Invalid tenant ID');
        }
        const banners = await this.bannerModel
            .find({ tenantId: new mongoose_2.Types.ObjectId(tenantId), isDeleted: { $ne: true } })
            .populate('imageId', 'url name storedName')
            .sort({ displayOrder: 1, createdAt: -1 })
            .lean()
            .exec();
        return this.enrichBanners(banners);
    }
    async findActive(tenantId, lang) {
        if (!mongoose_2.Types.ObjectId.isValid(tenantId)) {
            throw new common_1.BadRequestException('Invalid tenant ID');
        }
        const banners = await this.bannerModel
            .find({ tenantId: new mongoose_2.Types.ObjectId(tenantId), isActive: true, isDeleted: { $ne: true } })
            .populate('imageId', 'url name storedName')
            .sort({ displayOrder: 1, createdAt: -1 })
            .lean()
            .exec();
        const enriched = await this.enrichBanners(banners);
        return enriched.map((b) => (0, multilingual_projection_util_1.localizeObject)(b, lang, [{ field: 'title' }, { field: 'description' }]));
    }
    async findOne(id, tenantId) {
        if (!mongoose_2.Types.ObjectId.isValid(id)) {
            throw new common_1.BadRequestException('Invalid banner ID');
        }
        const query = { _id: new mongoose_2.Types.ObjectId(id), isDeleted: { $ne: true } };
        if (tenantId && mongoose_2.Types.ObjectId.isValid(tenantId)) {
            query.tenantId = { $in: [new mongoose_2.Types.ObjectId(tenantId), tenantId] };
        }
        const banner = await this.bannerModel
            .findOne(query)
            .populate('imageId', 'url name storedName')
            .exec();
        if (!banner) {
            throw new common_1.NotFoundException(`Banner with ID ${id} not found`);
        }
        return banner;
    }
    async update(id, updateBannerDto, tenantId) {
        if (!mongoose_2.Types.ObjectId.isValid(id)) {
            throw new common_1.BadRequestException('Invalid banner ID');
        }
        const query = { _id: new mongoose_2.Types.ObjectId(id), isDeleted: { $ne: true } };
        if (tenantId && mongoose_2.Types.ObjectId.isValid(tenantId)) {
            query.tenantId = { $in: [new mongoose_2.Types.ObjectId(tenantId), tenantId] };
        }
        const { tenantId: _, imageId, ...rest } = updateBannerDto;
        const updateData = { ...rest };
        if (imageId) {
            updateData.imageId = new mongoose_2.Types.ObjectId(imageId);
        }
        const banner = await this.bannerModel
            .findOneAndUpdate(query, { $set: updateData }, { new: true })
            .populate('imageId', 'url name storedName')
            .exec();
        if (!banner) {
            throw new common_1.NotFoundException(`Banner with ID ${id} not found`);
        }
        return banner;
    }
    async remove(id, tenantId) {
        if (!mongoose_2.Types.ObjectId.isValid(id)) {
            throw new common_1.BadRequestException('Invalid banner ID');
        }
        const query = { _id: id, isDeleted: { $ne: true } };
        if (tenantId) {
            query.tenantId = new mongoose_2.Types.ObjectId(tenantId);
        }
        const banner = await this.bannerModel.findOneAndUpdate(query, { $set: { isDeleted: true } }, { new: true }).exec();
        if (!banner) {
            throw new common_1.NotFoundException(`Banner with ID ${id} not found`);
        }
        return banner;
    }
    async reorder(bannerId, newOrder, tenantId) {
        if (!mongoose_2.Types.ObjectId.isValid(bannerId)) {
            throw new common_1.BadRequestException('Invalid banner ID');
        }
        const query = { _id: bannerId, isDeleted: { $ne: true } };
        if (tenantId) {
            query.tenantId = new mongoose_2.Types.ObjectId(tenantId);
        }
        const banner = await this.bannerModel
            .findOneAndUpdate(query, { displayOrder: newOrder }, { new: true })
            .populate('imageId', 'url name storedName')
            .exec();
        if (!banner) {
            throw new common_1.NotFoundException(`Banner with ID ${bannerId} not found`);
        }
        return banner;
    }
    async toggleActive(id, tenantId) {
        if (!mongoose_2.Types.ObjectId.isValid(id)) {
            throw new common_1.BadRequestException('Invalid banner ID');
        }
        const query = { _id: id, isDeleted: { $ne: true } };
        if (tenantId) {
            query.tenantId = new mongoose_2.Types.ObjectId(tenantId);
        }
        const banner = await this.bannerModel
            .findOne(query)
            .exec();
        if (!banner) {
            throw new common_1.NotFoundException(`Banner with ID ${id} not found`);
        }
        banner.isActive = !banner.isActive;
        await banner.save();
        return this.bannerModel
            .findById(id)
            .populate('imageId', 'url name storedName')
            .exec();
    }
};
exports.BannerService = BannerService;
exports.BannerService = BannerService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(banner_schema_1.Banner.name)),
    __param(1, (0, mongoose_1.InjectModel)(product_schema_1.Product.name)),
    __param(2, (0, mongoose_1.InjectModel)(category_schema_1.Category.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model])
], BannerService);
//# sourceMappingURL=banner.service.js.map