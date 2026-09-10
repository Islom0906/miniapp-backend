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
var ProductService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const product_schema_1 = require("./schemas/product.schema");
const search_statistic_schema_1 = require("./schemas/search-statistic.schema");
const tenant_schema_1 = require("../tenant/schemas/tenant.schema");
const client_schema_1 = require("../client/schemas/client.schema");
const client_subscription_service_1 = require("../client/client-subscription.service");
let ProductService = ProductService_1 = class ProductService {
    constructor(productModel, searchStatisticModel, tenantModel, clientModel, clientSubscriptionService) {
        this.productModel = productModel;
        this.searchStatisticModel = searchStatisticModel;
        this.tenantModel = tenantModel;
        this.clientModel = clientModel;
        this.clientSubscriptionService = clientSubscriptionService;
        this.logger = new common_1.Logger(ProductService_1.name);
    }
    async notifySubscribers(tenantId, product, type, oldPrice) {
        try {
            const tenant = await this.tenantModel.findOne({ _id: new mongoose_2.Types.ObjectId(tenantId), isDeleted: { $ne: true } }).exec();
            if (!tenant || !tenant.botToken) {
                this.logger.warn(`Notification skipped: botToken not configured for tenant ${tenantId}`);
                return;
            }
            const matchingSubs = await this.clientSubscriptionService.getMatchingSubscriptions(tenantId, product);
            if (matchingSubs.length === 0)
                return;
            const botToken = tenant.botToken;
            const botUsername = tenant.botUsername || '';
            const appUrl = botUsername
                ? `https://t.me/${botUsername.replace('@', '')}/app?startapp=product_${product._id.toString()}`
                : '';
            const currencyStr = tenant.currency || 'UZS';
            const formattedPrice = `${product.price.toLocaleString()} ${currencyStr}`;
            const formattedDiscountPrice = product.discount_price && product.discount_price > 0
                ? `${product.discount_price.toLocaleString()} ${currencyStr}`
                : '';
            for (const sub of matchingSubs) {
                const client = sub.clientId;
                if (!client || !client.telegramId || !client.isActive)
                    continue;
                let message = '';
                if (type === 'new') {
                    message = `🆕 <b>Yangi mahsulot!</b>\n\nTanlagan filtrlaringizga mos yangi mahsulot qo'shildi:\n\n`;
                    message += `🛍 <b>Nomi:</b> ${product.title}\n`;
                    if (formattedDiscountPrice) {
                        message += `💵 <b>Narxi:</b> ~${formattedPrice}~ <b>${formattedDiscountPrice}</b>\n`;
                    }
                    else {
                        message += `💵 <b>Narxi:</b> ${formattedPrice}\n`;
                    }
                }
                else if (type === 'discount') {
                    const oldPriceStr = oldPrice ? `${oldPrice.toLocaleString()} ${currencyStr}` : formattedPrice;
                    message = `🔥 <b>Chegirma!</b>\n\nSiz qiziqqan filtrlardagi mahsulot arzonlashdi:\n\n`;
                    message += `🛍 <b>Nomi:</b> ${product.title}\n`;
                    message += `💵 <b>Eski narx:</b> ~${oldPriceStr}~\n`;
                    message += `💸 <b>Yangi narx:</b> ${formattedDiscountPrice || formattedPrice}\n`;
                }
                if (product.text) {
                    message += `📝 <b>Batafsil:</b> ${product.text.substring(0, 100)}${product.text.length > 100 ? '...' : ''}\n`;
                }
                const replyMarkup = appUrl ? {
                    inline_keyboard: [[
                            { text: "📲 Mahsulotni ko'rish", url: appUrl }
                        ]]
                } : undefined;
                fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        chat_id: client.telegramId,
                        text: message,
                        parse_mode: 'HTML',
                        reply_markup: replyMarkup,
                    })
                }).catch(err => this.logger.error(`Failed to send Telegram message to client ${client._id}: ${err.message}`));
            }
        }
        catch (error) {
            this.logger.error(`Error notifying subscribers for product ${product._id}:`, error);
        }
    }
    async create(createProductDto) {
        const normalizedDto = this.normalizeProductPrices({ ...createProductDto });
        const { tenantId, categoryId, imageIds, variants, ...rest } = normalizedDto;
        const product = new this.productModel({
            ...rest,
            tenantId: new mongoose_2.Types.ObjectId(tenantId),
            categoryId: new mongoose_2.Types.ObjectId(categoryId),
            imageIds: imageIds ? imageIds.map(id => new mongoose_2.Types.ObjectId(id)) : [],
            variants: variants || [],
        });
        const saved = await product.save();
        this.notifySubscribers(tenantId, saved, 'new').catch(err => this.logger.error(`Failed to trigger notifications for new product ${saved._id}`, err));
        return saved.populate('imageIds', 'url name storedName');
    }
    async update(id, updateProductDto) {
        const existing = await this.productModel.findById(id).exec();
        if (!existing) {
            throw new common_1.NotFoundException(`Product with ID "${id}" not found`);
        }
        const oldPrice = existing.discount_price && existing.discount_price > 0
            ? existing.discount_price
            : existing.price;
        const merged = {
            hasVariantPricing: updateProductDto.hasVariantPricing !== undefined ? updateProductDto.hasVariantPricing : existing.hasVariantPricing,
            variants: updateProductDto.variants !== undefined ? updateProductDto.variants : existing.variants,
            price: updateProductDto.price !== undefined ? updateProductDto.price : existing.price,
            discount_price: updateProductDto.discount_price !== undefined ? updateProductDto.discount_price : existing.discount_price,
            cost_price: updateProductDto.cost_price !== undefined ? updateProductDto.cost_price : existing.cost_price,
        };
        const normalizedMerged = this.normalizeProductPrices(merged);
        const { categoryId, imageIds, variants, ...rest } = updateProductDto;
        const updateData = {
            ...rest,
            price: normalizedMerged.price,
            discount_price: normalizedMerged.discount_price,
            cost_price: normalizedMerged.cost_price,
            hasVariantPricing: normalizedMerged.hasVariantPricing,
        };
        if (categoryId) {
            updateData.categoryId = new mongoose_2.Types.ObjectId(categoryId);
        }
        if (imageIds !== undefined) {
            updateData.imageIds = imageIds ? imageIds.map(id => new mongoose_2.Types.ObjectId(id)) : [];
        }
        if (variants !== undefined) {
            updateData.variants = normalizedMerged.variants || [];
        }
        const product = await this.productModel.findByIdAndUpdate(id, { $set: updateData }, { new: true })
            .populate('imageIds', 'url name storedName')
            .exec();
        const newPrice = product.discount_price && product.discount_price > 0
            ? product.discount_price
            : product.price;
        if (product.discount_price && product.discount_price > 0 && newPrice < oldPrice) {
            this.notifySubscribers(product.tenantId.toString(), product, 'discount', oldPrice).catch(err => this.logger.error(`Failed to trigger notifications for discount product ${product._id}`, err));
        }
        return product;
    }
    async findOne(id) {
        const product = await this.productModel.findOne({ _id: id, isDeleted: { $ne: true } })
            .populate('imageIds', 'url name storedName')
            .exec();
        if (!product) {
            throw new common_1.NotFoundException(`Product with ID "${id}" not found`);
        }
        await this.productModel.findByIdAndUpdate(id, { $inc: { viewsCount: 1 } }).exec()
            .catch(err => this.logger.error(`Failed to increment viewsCount for product ${id}`, err));
        product.viewsCount = (product.viewsCount || 0) + 1;
        return product;
    }
    async remove(id) {
        const result = await this.productModel.updateOne({ _id: id, isDeleted: { $ne: true } }, { $set: { isDeleted: true } }).exec();
        if (result.matchedCount === 0) {
            throw new common_1.NotFoundException(`Product with ID "${id}" not found`);
        }
    }
    async search(tenantId, categoryId, filters, minPrice, maxPrice, search, page, limit, onlyInStock = false) {
        const pageNum = page ? Number(page) : 1;
        const limitNum = limit ? Number(limit) : 10;
        const skip = (pageNum - 1) * limitNum;
        const query = {
            tenantId: new mongoose_2.Types.ObjectId(tenantId),
            isDeleted: { $ne: true }
        };
        if (onlyInStock) {
            query.inStock = { $ne: false };
        }
        if (search) {
            query.title = { $regex: search, $options: 'i' };
            const trimmedSearch = search.trim();
            if (trimmedSearch.length >= 2) {
                const normalized = trimmedSearch.toLowerCase();
                this.searchStatisticModel.updateOne({ tenantId: new mongoose_2.Types.ObjectId(tenantId), query: normalized }, {
                    $inc: { count: 1 },
                    $set: { lastSearchedAt: new Date() },
                    $setOnInsert: { isActive: true }
                }, { upsert: true }).exec().catch(err => this.logger.error(`Failed to log search query "${normalized}" for tenant ${tenantId}`, err));
            }
        }
        if (categoryId) {
            query.categoryId = new mongoose_2.Types.ObjectId(categoryId);
        }
        if (minPrice !== undefined || maxPrice !== undefined) {
            query.price = {};
            if (minPrice !== undefined) {
                query.price.$gte = minPrice;
            }
            if (maxPrice !== undefined) {
                query.price.$lte = maxPrice;
            }
        }
        if (filters) {
            for (const [key, value] of Object.entries(filters)) {
                if (key !== 'tenantId' &&
                    key !== 'categoryId' &&
                    key !== 'minPrice' &&
                    key !== 'maxPrice' &&
                    key !== 'search' &&
                    key !== 'page' &&
                    key !== 'limit') {
                    if (Array.isArray(value)) {
                        query[`attributes.${key}`] = { $in: value };
                    }
                    else {
                        query[`attributes.${key}`] = value;
                    }
                }
            }
        }
        const [data, total] = await Promise.all([
            this.productModel
                .find(query)
                .select('-variants -options -characteristics -hasVariantPricing -inStock -categoryId -tenantId')
                .skip(skip)
                .limit(limitNum)
                .populate('imageIds', 'url name storedName')
                .exec(),
            this.productModel.countDocuments(query).exec(),
        ]);
        return {
            data,
            pagination: {
                page: pageNum,
                limit: limitNum,
                total,
                totalPages: Math.ceil(total / limitNum),
            },
        };
    }
    async findAllByTenant(tenantId) {
        return this.productModel.find({ tenantId: new mongoose_2.Types.ObjectId(tenantId), isDeleted: { $ne: true } })
            .populate('imageIds', 'url name storedName')
            .exec();
    }
    async getPriceRange(tenantId, categoryId) {
        const match = {
            tenantId: new mongoose_2.Types.ObjectId(tenantId),
            isDeleted: { $ne: true },
            price: { $exists: true, $ne: null }
        };
        if (categoryId) {
            match.categoryId = new mongoose_2.Types.ObjectId(categoryId);
        }
        const result = await this.productModel.aggregate([
            { $match: match },
            {
                $group: {
                    _id: null,
                    minPrice: { $min: '$price' },
                    maxPrice: { $max: '$price' },
                },
            },
        ]).exec();
        if (!result || result.length === 0) {
            return { minPrice: 0, maxPrice: 0 };
        }
        return {
            minPrice: result[0].minPrice ?? 0,
            maxPrice: result[0].maxPrice ?? 0,
        };
    }
    async getAvailableFilters(tenantId, categoryId) {
        const match = {
            tenantId: new mongoose_2.Types.ObjectId(tenantId),
            isDeleted: { $ne: true },
            attributes: { $exists: true, $ne: null }
        };
        if (categoryId) {
            match.categoryId = new mongoose_2.Types.ObjectId(categoryId);
        }
        const result = await this.productModel.aggregate([
            { $match: match },
            { $project: { attributesArray: { $objectToArray: '$attributes' } } },
            { $unwind: '$attributesArray' },
            {
                $group: {
                    _id: '$attributesArray.k',
                    values: { $addToSet: '$attributesArray.v' }
                }
            }
        ]).exec();
        const filters = {};
        if (result && result.length > 0) {
            for (const item of result) {
                if (item._id && item.values) {
                    filters[item._id] = item.values;
                }
            }
        }
        return filters;
    }
    async getProductCountsByCategory(tenantId) {
        const counts = await this.productModel.aggregate([
            {
                $match: {
                    tenantId: new mongoose_2.Types.ObjectId(tenantId),
                    isDeleted: { $ne: true },
                    inStock: { $ne: false }
                }
            },
            {
                $group: {
                    _id: '$categoryId',
                    count: { $sum: 1 }
                }
            }
        ]).exec();
        const countsMap = {};
        for (const item of counts) {
            if (item._id) {
                countsMap[item._id.toString()] = item.count;
            }
        }
        return countsMap;
    }
    async getAvailableFiltersWithCounts(tenantId, categoryId) {
        const match = {
            tenantId: new mongoose_2.Types.ObjectId(tenantId),
            isDeleted: { $ne: true },
            inStock: { $ne: false },
            attributes: { $exists: true, $ne: null }
        };
        if (categoryId) {
            match.categoryId = new mongoose_2.Types.ObjectId(categoryId);
        }
        const result = await this.productModel.aggregate([
            { $match: match },
            { $project: { attributesArray: { $objectToArray: '$attributes' } } },
            { $unwind: '$attributesArray' },
            {
                $group: {
                    _id: {
                        key: '$attributesArray.k',
                        value: '$attributesArray.v'
                    },
                    count: { $sum: 1 }
                }
            },
            {
                $group: {
                    _id: '$_id.key',
                    values: {
                        $push: {
                            value: '$_id.value',
                            count: '$count'
                        }
                    }
                }
            }
        ]).exec();
        const filters = {};
        if (result && result.length > 0) {
            for (const item of result) {
                if (item._id && item.values) {
                    filters[item._id] = item.values;
                }
            }
        }
        return filters;
    }
    async getPopularSearches(tenantId, limit = 10) {
        return this.searchStatisticModel
            .find({
            tenantId: new mongoose_2.Types.ObjectId(tenantId),
            isActive: { $ne: false },
        })
            .sort({ count: -1 })
            .limit(limit)
            .exec();
    }
    async getPopularProducts(tenantId, limit = 10) {
        return this.productModel
            .find({
            tenantId: new mongoose_2.Types.ObjectId(tenantId),
            isDeleted: { $ne: true },
            viewsCount: { $gt: 0 }
        })
            .sort({ viewsCount: -1 })
            .limit(limit)
            .populate('imageIds', 'url name storedName')
            .exec();
    }
    async updateBulkDiscount(productIds, discountPercent) {
        const objectIds = productIds.map(id => new mongoose_2.Types.ObjectId(id));
        let result;
        if (discountPercent === 0) {
            result = await this.productModel.updateMany({ _id: { $in: objectIds } }, [
                {
                    $set: {
                        discount_price: 0,
                        variants: {
                            $cond: {
                                if: { $isArray: "$variants" },
                                then: {
                                    $map: {
                                        input: "$variants",
                                        as: "v",
                                        in: {
                                            $mergeObjects: [
                                                "$$v",
                                                { discount_price: 0 }
                                            ]
                                        }
                                    }
                                },
                                else: []
                            }
                        }
                    }
                }
            ]).exec();
        }
        else {
            result = await this.productModel.updateMany({ _id: { $in: objectIds } }, [
                {
                    $set: {
                        discount_price: {
                            $round: [
                                {
                                    $subtract: [
                                        '$price',
                                        { $multiply: ['$price', discountPercent / 100] }
                                    ]
                                },
                                2
                            ]
                        },
                        variants: {
                            $cond: {
                                if: { $isArray: "$variants" },
                                then: {
                                    $map: {
                                        input: "$variants",
                                        as: "v",
                                        in: {
                                            $mergeObjects: [
                                                "$$v",
                                                {
                                                    discount_price: {
                                                        $cond: {
                                                            if: { $gt: ["$$v.price", 0] },
                                                            then: {
                                                                $round: [
                                                                    {
                                                                        $subtract: [
                                                                            "$$v.price",
                                                                            { $multiply: ["$$v.price", discountPercent / 100] }
                                                                        ]
                                                                    },
                                                                    2
                                                                ]
                                                            },
                                                            else: 0
                                                        }
                                                    }
                                                }
                                            ]
                                        }
                                    }
                                },
                                else: []
                            }
                        }
                    }
                }
            ]).exec();
        }
        return {
            success: true,
            modifiedCount: result.modifiedCount,
        };
    }
    async updateBulkStock(productIds, inStock) {
        const objectIds = productIds.map(id => new mongoose_2.Types.ObjectId(id));
        const result = await this.productModel.updateMany({ _id: { $in: objectIds } }, { $set: { inStock } }).exec();
        return {
            success: true,
            modifiedCount: result.modifiedCount,
        };
    }
    normalizeProductPrices(productData) {
        if (productData.hasVariantPricing && productData.variants && productData.variants.length > 0) {
            const validVariants = productData.variants.filter((v) => typeof v.price === 'number');
            if (validVariants.length > 0) {
                const cheapestVariant = validVariants.reduce((min, cur) => (cur.price < min.price ? cur : min), validVariants[0]);
                productData.price = cheapestVariant.price;
                productData.discount_price = cheapestVariant.discount_price || 0;
                productData.cost_price = cheapestVariant.cost_price || 0;
            }
        }
        else {
            if (productData.variants) {
                productData.variants = productData.variants.map((v) => {
                    const { price, discount_price, cost_price, ...rest } = v;
                    return rest;
                });
            }
        }
        return productData;
    }
};
exports.ProductService = ProductService;
exports.ProductService = ProductService = ProductService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(product_schema_1.Product.name)),
    __param(1, (0, mongoose_1.InjectModel)(search_statistic_schema_1.SearchStatistic.name)),
    __param(2, (0, mongoose_1.InjectModel)(tenant_schema_1.Tenant.name)),
    __param(3, (0, mongoose_1.InjectModel)(client_schema_1.Client.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        client_subscription_service_1.ClientSubscriptionService])
], ProductService);
//# sourceMappingURL=product.service.js.map