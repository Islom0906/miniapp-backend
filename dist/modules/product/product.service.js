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
const category_schema_1 = require("../category/schemas/category.schema");
const client_subscription_service_1 = require("../client/client-subscription.service");
const file_service_1 = require("../../file/file.service");
const multilingual_projection_util_1 = require("../../common/utils/multilingual-projection.util");
const excel_image_util_1 = require("./utils/excel-image.util");
const ExcelJS = require("exceljs");
let ProductService = ProductService_1 = class ProductService {
    constructor(productModel, searchStatisticModel, tenantModel, clientModel, categoryModel, clientSubscriptionService, fileService) {
        this.productModel = productModel;
        this.searchStatisticModel = searchStatisticModel;
        this.tenantModel = tenantModel;
        this.clientModel = clientModel;
        this.categoryModel = categoryModel;
        this.clientSubscriptionService = clientSubscriptionService;
        this.fileService = fileService;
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
    async findOne(id, lang) {
        if (!mongoose_2.Types.ObjectId.isValid(id)) {
            throw new common_1.NotFoundException(`Product with ID "${id}" not found`);
        }
        const results = await this.productModel.aggregate([
            {
                $match: {
                    _id: new mongoose_2.Types.ObjectId(id),
                    isDeleted: { $ne: true },
                },
            },
            {
                $lookup: {
                    from: 'files',
                    localField: 'imageIds',
                    foreignField: '_id',
                    as: 'imageIds',
                    pipeline: [{ $project: { url: 1, name: 1, storedName: 1 } }],
                },
            },
            {
                $lookup: {
                    from: 'categories',
                    localField: 'categoryId',
                    foreignField: '_id',
                    as: 'categoryId',
                    pipeline: [{ $project: { name: 1, name_ru: 1, name_en: 1, _id: 1 } }],
                },
            },
            {
                $unwind: { path: '$categoryId', preserveNullAndEmptyArrays: true },
            },
        ]).exec();
        if (!results || results.length === 0) {
            throw new common_1.NotFoundException(`Product with ID "${id}" not found`);
        }
        const product = results[0];
        this.productModel.updateOne({ _id: new mongoose_2.Types.ObjectId(id) }, { $inc: { viewsCount: 1 } }).exec()
            .catch(err => this.logger.error(`Failed to increment viewsCount for product ${id}`, err));
        product.viewsCount = (product.viewsCount || 0) + 1;
        product.id = product._id ? product._id.toString() : '';
        if (lang) {
            if (product.categoryId) {
                product.categoryId = (0, multilingual_projection_util_1.localizeObject)(product.categoryId, lang, [{ field: 'name' }]);
            }
            return (0, multilingual_projection_util_1.localizeObject)(product, lang, [
                { field: 'title' },
                { field: 'text' },
                { field: 'options', isNestedOptions: true },
                { field: 'characteristics', isNestedCharacteristics: true },
            ]);
        }
        return product;
    }
    async remove(id) {
        const result = await this.productModel.updateOne({ _id: id, isDeleted: { $ne: true } }, { $set: { isDeleted: true } }).exec();
        if (result.matchedCount === 0) {
            throw new common_1.NotFoundException(`Product with ID "${id}" not found`);
        }
    }
    async search(tenantId, categoryId, filters, minPrice, maxPrice, search, page, limit, onlyInStock = false, lang) {
        const pageNum = page ? Number(page) : 1;
        const limitNum = limit ? Number(limit) : 10;
        const skip = (pageNum - 1) * limitNum;
        const matchQuery = {
            tenantId: new mongoose_2.Types.ObjectId(tenantId),
            isDeleted: { $ne: true }
        };
        if (onlyInStock) {
            matchQuery.inStock = { $ne: false };
        }
        if (search) {
            const searchRegex = { $regex: search, $options: 'i' };
            matchQuery.$or = [
                { title: searchRegex },
                { title_ru: searchRegex },
                { title_en: searchRegex },
                { text: searchRegex },
                { text_ru: searchRegex },
                { text_en: searchRegex },
            ];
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
        if (categoryId && mongoose_2.Types.ObjectId.isValid(categoryId)) {
            matchQuery.categoryId = new mongoose_2.Types.ObjectId(categoryId);
        }
        if (minPrice !== undefined || maxPrice !== undefined) {
            matchQuery.price = {};
            if (minPrice !== undefined) {
                matchQuery.price.$gte = minPrice;
            }
            if (maxPrice !== undefined) {
                matchQuery.price.$lte = maxPrice;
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
                        matchQuery[`attributes.${key}`] = { $in: value };
                    }
                    else {
                        matchQuery[`attributes.${key}`] = value;
                    }
                }
            }
        }
        const result = await this.productModel.aggregate([
            { $match: matchQuery },
            {
                $facet: {
                    data: [
                        { $sort: { createdAt: -1 } },
                        { $skip: skip },
                        { $limit: limitNum },
                        {
                            $lookup: {
                                from: 'files',
                                localField: 'imageIds',
                                foreignField: '_id',
                                as: 'imageIds',
                                pipeline: [{ $project: { url: 1, name: 1, storedName: 1 } }],
                            },
                        },
                        {
                            $addFields: {
                                title: (0, multilingual_projection_util_1.getLocalizedFieldExpr)('title', lang),
                                text: (0, multilingual_projection_util_1.getLocalizedFieldExpr)('text', lang),
                            },
                        },
                        {
                            $project: {
                                title_ru: 0,
                                title_en: 0,
                                text_ru: 0,
                                text_en: 0,
                                variants: 0,
                                options: 0,
                                characteristics: 0,
                                hasVariantPricing: 0,
                                inStock: 0,
                                categoryId: 0,
                                tenantId: 0,
                            },
                        },
                    ],
                    totalCount: [{ $count: 'total' }],
                },
            },
        ]).exec();
        const data = result[0]?.data || [];
        const total = result[0]?.totalCount[0]?.total || 0;
        return {
            data,
            pagination: {
                page: pageNum,
                limit: limitNum,
                total,
                totalPages: Math.ceil(total / limitNum) || 0,
            },
        };
    }
    async findAllByTenant(tenantId) {
        if (!mongoose_2.Types.ObjectId.isValid(tenantId)) {
            throw new common_1.BadRequestException('Invalid tenant ID');
        }
        return this.productModel.aggregate([
            {
                $match: {
                    tenantId: new mongoose_2.Types.ObjectId(tenantId),
                    isDeleted: { $ne: true },
                },
            },
            { $sort: { createdAt: -1 } },
            {
                $lookup: {
                    from: 'files',
                    localField: 'imageIds',
                    foreignField: '_id',
                    as: 'imageIds',
                    pipeline: [{ $project: { url: 1, name: 1, storedName: 1 } }],
                },
            },
        ]).exec();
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
    async generateProductExcelTemplate(tenantId) {
        const workbook = new ExcelJS.Workbook();
        workbook.creator = 'MiniApp Admin';
        workbook.created = new Date();
        const worksheet = workbook.addWorksheet('Mahsulotlar', {
            views: [{ showGridLines: true }],
        });
        worksheet.columns = [
            { key: 'title', width: 32 },
            { key: 'categoryName', width: 26 },
            { key: 'price', width: 20 },
            { key: 'discount_price', width: 20 },
            { key: 'cost_price', width: 18 },
            { key: 'inStock', width: 22 },
            { key: 'text', width: 40 },
            { key: 'categoryFilters', width: 50 },
            { key: 'characteristics', width: 50 },
            { key: 'variants', width: 65 },
            { key: 'images', width: 28 },
        ];
        const headerRow = worksheet.addRow([
            'Mahsulot Nomi *',
            'Kategoriya Nomi *',
            'Narxi *',
            'Chegirma Narxi',
            'Tannarxi',
            "Mavjudligi (Ha / Yo'q)",
            'Tavsif / Izoh',
            'Kategoriya Filtrlari (Brend: Apple | RAM: 8GB)',
            'Mahsulot Xususiyatlari (Vazni: 220g | Kafolat: 1 yil)',
            'Variantlar / Kombinatsiyalar ( [Rangi: Qora, Xotira: 128GB, Narxi: 1200000] | [Rangi: Oq, Xotira: 256GB, Narxi: 1400000] )',
            'Rasmlar (Rasm faylini shu qatorga joylang)',
        ]);
        headerRow.height = 32;
        headerRow.eachCell((cell) => {
            cell.fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: 'FF4F46E5' },
            };
            cell.font = {
                bold: true,
                color: { argb: 'FFFFFFFF' },
                size: 11,
            };
            cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
            cell.border = {
                top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
                left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
                bottom: { style: 'medium', color: { argb: 'FF3730A3' } },
                right: { style: 'thin', color: { argb: 'FFCBD5E1' } },
            };
        });
        const sampleRows = [
            [
                'iPhone 15 Pro Max',
                'Smartfonlar',
                15000000,
                14200000,
                12000000,
                'Ha',
                'Original Apple flagmani, yangi titan korpus',
                'Brend: Apple | Model: iPhone 15 Pro Max',
                'Kafolat: 1 yil | Ogirligi: 221g | Material: Titan | Ekran: 6.7 OLED 120Hz',
                '[Rangi: Qora, Xotira: 256GB, Narxi: 14200000, Chegirma: 13500000] | [Rangi: Natural Titan, Xotira: 512GB, Narxi: 16500000, Chegirma: 15800000]',
                '',
            ],
            [
                'Samsung Galaxy S24 Ultra',
                'Smartfonlar',
                14500000,
                13800000,
                11500000,
                'Ha',
                'Snapdragon 8 Gen 3, S-Pen ruchkasi bilan',
                'Brend: Samsung | Model: Galaxy S24 Ultra',
                'Kafolat: 1 yil | Ogirligi: 232g | Korpus: Titan | Kamera: 200MP',
                '[Rangi: Qora, Xotira: 256GB, Narxi: 13800000] | [Rangi: Kulrang, Xotira: 512GB, Narxi: 15500000]',
                '',
            ],
            [
                'MacBook Pro 14" M3',
                'Noutbuklar',
                22000000,
                0,
                19000000,
                'Ha',
                'Apple M3 chip, 16GB Unified memory, 512GB SSD',
                'Brend: Apple | Protsessor: Apple M3 | Xotira: 512GB',
                'Kafolat: 1 yil | Ekran: 14.2 Liquid Retina XDR | Ogirligi: 1.55kg | Akkumulyator: 70Wh',
                '[Rangi: Space Gray, RAM: 8GB, Narxi: 22000000] | [Rangi: Silver, RAM: 16GB, Narxi: 25000000]',
                '',
            ],
            [
                'AirPods Pro 2 (Type-C)',
                'Aksessuarlar',
                2800000,
                2500000,
                2000000,
                'Ha',
                'Faol shovqin bekor qilish (ANC), MagSafe zaryadlash qutisi',
                'Brend: Apple | Turi: Quloqchin',
                'Kafolat: 1 yil | Ulanish: Bluetooth 5.3, Type-C | Avtonomiya: 30 soat',
                '',
                '',
            ],
            [
                'Oversize Hoodie',
                'Kiyimlar',
                350000,
                290000,
                200000,
                'Ha',
                '100% paxta, zamonaviy erkin bichim',
                'Brend: Local | Jinsi: Erkaklar | Mavsum: Kuz-Qish',
                'Material: 100% Paxta | Ishlab chiqarilgan: Uzbekiston | Qalinligi: 3 ipli futer',
                "[Rangi: Qora, O'lcham: L, Narxi: 290000] | [Rangi: Qora, O'lcham: XL, Narxi: 290000] | [Rangi: Moviy, O'lcham: M, Narxi: 290000]",
                '',
            ],
        ];
        sampleRows.forEach((rowValues) => {
            const row = worksheet.addRow(rowValues);
            row.height = 36;
            row.eachCell((cell, colNumber) => {
                cell.alignment = { vertical: 'middle', wrapText: true };
                cell.font = { size: 10, color: { argb: 'FF1E293B' } };
                cell.border = {
                    top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
                    left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
                    bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
                    right: { style: 'thin', color: { argb: 'FFE2E8F0' } },
                };
                if (colNumber === 1) {
                    cell.font = { bold: true, size: 10, color: { argb: 'FF0F172A' } };
                }
                else if (colNumber === 3) {
                    cell.font = { bold: true, size: 10, color: { argb: 'FF059669' } };
                }
            });
        });
        const guideSheet = workbook.addWorksheet("Qo'llanma");
        guideSheet.columns = [{ width: 32 }, { width: 90 }];
        const titleRow = guideSheet.addRow(["Ustun", "Tushuntirish va to'ldirish qoidasi"]);
        titleRow.font = { bold: true, size: 12 };
        guideSheet.addRow([]);
        const instructions = [
            ["1. Mahsulot Nomi", "Majburiy. Mahsulotning to'liq nomi yoziladi (Masalan: iPhone 15 Pro Max)."],
            ["2. Kategoriya Nomi", "Majburiy. Mahsulot tegishli bo'lgan kategoriya nomi (Masalan: Smartfonlar). Agar kategoriya bazada yo'q bo'lsa, avtomatik yaratiladi."],
            ["3. Narxi", "Majburiy. Asosiy sotuv narxi raqamda (Masalan: 15000000). Variantlar mavjud bo'lsa, asosiy boshlang'ich narx."],
            ["4. Chegirma Narxi", "Ixtiyoriy. Chegirmadagi sotuv narxi raqamda (Masalan: 14200000), bo'lmasa 0 yoki bo'sh qoldiriladi."],
            ["5. Tannarxi", "Ixtiyoriy. Mahsulot tannarxi raqamda (Masalan: 12000000)."],
            ["6. Mavjudligi", "Sotuvda mavjud bo'lsa 'Ha' yoki '1', mavjud bo'lmasa 'Yo'q' yoki '0'."],
            ["7. Tavsif / Izoh", "Ixtiyoriy. Mahsulot haqidagi umumiy tavsif matni."],
            ["8. Kategoriya Filtrlari", "Kategoriyaning qidiruv va filtrlash mezonlari (Format: Brend: Apple | RAM: 8GB | Xotira: 256GB). Kategoriyaga ham, mahsulot attributlariga ham birikadi."],
            ["9. Mahsulot Xususiyatlari", "Характеристики - mahsulotning texnik pasport ma'lumotlari (Format: Kafolat: 1 yil | Ogirligi: 220g | Ekran: 6.7 OLED). Faqat mahsulotning 'characteristics' ro'yxatiga yoziladi."],
            ["10. Variantlar / Kombinatsiyalar", "Варианты товара (Опции и комбинации). Format: [Rangi: Qora, Xotira: 128GB, Narxi: 1200000] | [Rangi: Oq, Xotira: 256GB, Narxi: 1400000, Chegirma: 1350000]. Har bir qavs ichida parametrlar va alohida narxi ko'rsatiladi. Tizim avtomatik options va variants generatsiya qiladi."],
            ["11. Rasmlar", "Ixtiyoriy. Mahsulotga tegishli qatorga (11-ustunga) 1 ta yoki bir nechta rasm (PNG, JPG, WEBP, GIF) joylashingiz mumkin. 'Place over cells' (katak ustiga) va 'Place in cell' (katak ichiga) usullari qo'llab-quvvatlanadi. Mavjud mahsulot yangilanganda rasm bo'sh qoldirilsa, eski rasmlar saqlanib qoladi."],
        ];
        instructions.forEach(([step, desc]) => {
            const r = guideSheet.addRow([step, desc]);
            r.font = { size: 10 };
            r.alignment = { vertical: 'middle', wrapText: true };
        });
        const buffer = await workbook.xlsx.writeBuffer();
        return Buffer.from(buffer);
    }
    async importProductsFromExcel(fileBuffer, defaultTenantId) {
        if (!fileBuffer || fileBuffer.length === 0) {
            throw new common_1.BadRequestException("Excel fayl topilmadi yoki bo'sh");
        }
        const workbook = new ExcelJS.Workbook();
        try {
            await workbook.xlsx.load(fileBuffer);
        }
        catch (err) {
            throw new common_1.BadRequestException('Yaroqsiz Excel fayl formati');
        }
        const worksheet = workbook.getWorksheet('Mahsulotlar') || workbook.worksheets[0];
        if (!worksheet) {
            throw new common_1.BadRequestException('Excel faylda sahifa topilmadi');
        }
        let detectedTenantId = defaultTenantId && mongoose_2.Types.ObjectId.isValid(defaultTenantId) ? defaultTenantId : '';
        if (!detectedTenantId) {
            for (let r = 1; r <= Math.min(worksheet.rowCount, 3); r++) {
                const row = worksheet.getRow(r);
                row.eachCell((cell) => {
                    const val = (cell.text || '').trim();
                    if (mongoose_2.Types.ObjectId.isValid(val) && val.length === 24) {
                        detectedTenantId = val;
                    }
                });
                if (detectedTenantId)
                    break;
            }
        }
        if (!detectedTenantId || !mongoose_2.Types.ObjectId.isValid(detectedTenantId)) {
            throw new common_1.BadRequestException("Tenant ID aniqlanmadi. Iltimos, qayta tizimga kiring.");
        }
        const tenantObjectId = new mongoose_2.Types.ObjectId(detectedTenantId);
        const errors = [];
        const { imagesByRow, warnings: imageWarnings } = (0, excel_image_util_1.extractImagesByRowFromExcel)(fileBuffer, workbook, worksheet);
        if (imageWarnings.length > 0) {
            errors.push(...imageWarnings);
        }
        const categoryCache = new Map();
        const existingCategories = await this.categoryModel
            .find({ tenantId: tenantObjectId, isDeleted: { $ne: true } })
            .exec();
        for (const cat of existingCategories) {
            categoryCache.set(cat.name.toLowerCase().trim(), cat);
        }
        const existingProducts = await this.productModel
            .find({ tenantId: tenantObjectId, isDeleted: { $ne: true } })
            .select('_id title')
            .lean()
            .exec();
        const productTitleToIdMap = new Map();
        for (const p of existingProducts) {
            if (p.title) {
                productTitleToIdMap.set(p.title.toLowerCase().trim(), p._id);
            }
        }
        const bulkOperations = [];
        let createdCount = 0;
        let updatedCount = 0;
        let uploadedImagesCount = 0;
        for (let rowNumber = 1; rowNumber <= worksheet.rowCount; rowNumber++) {
            const row = worksheet.getRow(rowNumber);
            if (!row || !row.hasValues)
                continue;
            const cell1 = (row.getCell(1).text || '').trim();
            const cell2 = (row.getCell(2).text || '').trim();
            const cell3 = (row.getCell(3).text || '').trim();
            const cell4 = (row.getCell(4).text || '').trim();
            const cell5 = (row.getCell(5).text || '').trim();
            const cell6 = (row.getCell(6).text || '').trim();
            const cell7 = (row.getCell(7).text || '').trim();
            const cell8 = (row.getCell(8).text || '').trim();
            const cell9 = (row.getCell(9).text || '').trim();
            const cell10 = (row.getCell(10).text || '').trim();
            if (!cell1 ||
                cell1.toLowerCase().includes('mahsulot nomi') ||
                cell1.toLowerCase().includes('product title') ||
                cell1.toLowerCase() === 'nomi' ||
                cell1.toLowerCase() === 'title') {
                continue;
            }
            const title = cell1;
            const categoryName = cell2 || 'Umumiy';
            const cleanPriceStr = cell3.replace(/[^\d.]/g, '');
            const parsedPrice = cleanPriceStr ? parseFloat(cleanPriceStr) : 0;
            let price = !isNaN(parsedPrice) && parsedPrice >= 0 ? parsedPrice : 0;
            const cleanDiscountStr = cell4.replace(/[^\d.]/g, '');
            const parsedDiscount = cleanDiscountStr ? parseFloat(cleanDiscountStr) : 0;
            let discount_price = !isNaN(parsedDiscount) && parsedDiscount >= 0 ? parsedDiscount : 0;
            const cleanCostStr = cell5.replace(/[^\d.]/g, '');
            const parsedCost = cleanCostStr ? parseFloat(cleanCostStr) : 0;
            let cost_price = !isNaN(parsedCost) && parsedCost >= 0 ? parsedCost : 0;
            const inStockLower = cell6.toLowerCase();
            const inStock = !(inStockLower === "yo'q" ||
                inStockLower === 'yoq' ||
                inStockLower === 'no' ||
                inStockLower === '0' ||
                inStockLower === 'false');
            const text = cell7;
            const attributesRecord = {};
            const newCategoryFilters = [];
            if (cell8) {
                const tokens = cell8.split(/[|;\n\r]+/).map((t) => t.trim()).filter(Boolean);
                for (const token of tokens) {
                    const colonIdx = token.indexOf(':');
                    if (colonIdx > 0) {
                        const key = token.substring(0, colonIdx).trim();
                        const val = token.substring(colonIdx + 1).trim();
                        if (key && val) {
                            attributesRecord[key] = val;
                            const valuesArray = val.split(',').map((v) => v.trim()).filter(Boolean);
                            newCategoryFilters.push({ key, values: valuesArray });
                        }
                    }
                }
            }
            const characteristicsList = [];
            if (cell9) {
                const charTokens = cell9.split(/[|;\n\r]+/).map((t) => t.trim()).filter(Boolean);
                for (const token of charTokens) {
                    const colonIdx = token.indexOf(':');
                    if (colonIdx > 0) {
                        const key = token.substring(0, colonIdx).trim();
                        const val = token.substring(colonIdx + 1).trim();
                        if (key && val) {
                            characteristicsList.push({ key, value: val });
                        }
                    }
                }
            }
            const parsedVariants = [];
            const optionsMap = new Map();
            let hasVariantPricing = false;
            if (cell10) {
                const rawVariantBlocks = cell10.match(/\[([^\]]+)\]/g) || cell10.split('|').filter(Boolean);
                for (const block of rawVariantBlocks) {
                    const cleanBlock = block.replace(/[\[\]]/g, '').trim();
                    if (!cleanBlock)
                        continue;
                    const variantAttrs = {};
                    let variantPrice = undefined;
                    let variantDiscountPrice = undefined;
                    let variantCostPrice = undefined;
                    let variantInStock = true;
                    const parts = cleanBlock.split(/[,;\n\r]+/).map((p) => p.trim()).filter(Boolean);
                    for (const part of parts) {
                        const colonIdx = part.indexOf(':');
                        if (colonIdx > 0) {
                            const key = part.substring(0, colonIdx).trim();
                            const val = part.substring(colonIdx + 1).trim();
                            const lowerKey = key.toLowerCase();
                            if (lowerKey === 'narxi' || lowerKey === 'narx' || lowerKey === 'price' || lowerKey === 'цена') {
                                const pVal = parseFloat(val.replace(/[^\d.]/g, ''));
                                if (!isNaN(pVal) && pVal > 0) {
                                    variantPrice = pVal;
                                    hasVariantPricing = true;
                                }
                            }
                            else if (lowerKey === 'chegirma' ||
                                lowerKey === 'chegirma narxi' ||
                                lowerKey === 'discount' ||
                                lowerKey === 'discount_price' ||
                                lowerKey === 'скидка') {
                                const dpVal = parseFloat(val.replace(/[^\d.]/g, ''));
                                if (!isNaN(dpVal))
                                    variantDiscountPrice = dpVal;
                            }
                            else if (lowerKey === 'tannarx' ||
                                lowerKey === 'tannarxi' ||
                                lowerKey === 'cost' ||
                                lowerKey === 'cost_price' ||
                                lowerKey === 'себестоимость') {
                                const cpVal = parseFloat(val.replace(/[^\d.]/g, ''));
                                if (!isNaN(cpVal))
                                    variantCostPrice = cpVal;
                            }
                            else if (lowerKey === 'mavjudligi' || lowerKey === 'instock' || lowerKey === 'в наличии') {
                                const vInStockLower = val.toLowerCase();
                                variantInStock = !(vInStockLower === "yo'q" ||
                                    vInStockLower === 'yoq' ||
                                    vInStockLower === 'no' ||
                                    vInStockLower === '0' ||
                                    vInStockLower === 'false');
                            }
                            else {
                                variantAttrs[key] = val;
                                if (!optionsMap.has(key)) {
                                    optionsMap.set(key, new Set());
                                }
                                optionsMap.get(key).add(val);
                            }
                        }
                    }
                    if (Object.keys(variantAttrs).length > 0) {
                        parsedVariants.push({
                            price: variantPrice !== undefined ? variantPrice : price,
                            discount_price: variantDiscountPrice !== undefined ? variantDiscountPrice : (discount_price || undefined),
                            cost_price: variantCostPrice !== undefined ? variantCostPrice : (cost_price || undefined),
                            inStock: variantInStock,
                            attributes: variantAttrs,
                        });
                    }
                }
            }
            const parsedOptions = Array.from(optionsMap.entries()).map(([name, valuesSet]) => ({
                name,
                values: Array.from(valuesSet),
            }));
            try {
                const catKey = categoryName.toLowerCase().trim();
                let category = categoryCache.get(catKey);
                if (!category) {
                    const newCat = new this.categoryModel({
                        tenantId: tenantObjectId,
                        name: categoryName,
                        filters: newCategoryFilters,
                    });
                    category = await newCat.save();
                    categoryCache.set(catKey, category);
                }
                else if (newCategoryFilters.length > 0) {
                    let categoryUpdated = false;
                    const filterMap = new Map();
                    for (const f of category.filters || []) {
                        filterMap.set(f.key.toLowerCase(), {
                            originalKey: f.key,
                            values: new Set(f.values || []),
                        });
                    }
                    for (const f of newCategoryFilters) {
                        const lower = f.key.toLowerCase();
                        if (!filterMap.has(lower)) {
                            filterMap.set(lower, {
                                originalKey: f.key,
                                values: new Set(f.values),
                            });
                            categoryUpdated = true;
                        }
                        else {
                            const item = filterMap.get(lower);
                            f.values.forEach((v) => {
                                if (!item.values.has(v)) {
                                    item.values.add(v);
                                    categoryUpdated = true;
                                }
                            });
                        }
                    }
                    if (categoryUpdated) {
                        category.filters = Array.from(filterMap.values()).map((item) => ({
                            key: item.originalKey,
                            values: Array.from(item.values),
                        }));
                        await category.save();
                    }
                }
                if (hasVariantPricing && parsedVariants.length > 0) {
                    const variantPrices = parsedVariants.map((v) => v.price).filter((p) => p !== undefined && p > 0);
                    if (variantPrices.length > 0) {
                        price = Math.min(...variantPrices);
                    }
                }
                const rowImages = imagesByRow.get(rowNumber) || [];
                let savedImageIds = [];
                if (rowImages.length > 0) {
                    const savedFiles = await this.fileService.uploadBuffers(rowImages.map((img) => ({
                        buffer: img.buffer,
                        originalName: img.originalName,
                    })));
                    savedImageIds = savedFiles.map((file) => file._id);
                    uploadedImagesCount += savedImageIds.length;
                }
                const titleKey = title.toLowerCase().trim();
                const existingProductId = productTitleToIdMap.get(titleKey);
                if (existingProductId) {
                    const updateFields = {
                        categoryId: category._id,
                        title,
                        price,
                        discount_price: discount_price > 0 ? discount_price : 0,
                        cost_price: cost_price > 0 ? cost_price : 0,
                        inStock,
                        text: text || '',
                        attributes: attributesRecord,
                        characteristics: characteristicsList,
                        options: parsedOptions,
                        variants: parsedVariants,
                        hasVariantPricing,
                    };
                    if (savedImageIds.length > 0) {
                        updateFields.imageIds = savedImageIds;
                    }
                    bulkOperations.push({
                        updateOne: {
                            filter: { _id: existingProductId },
                            update: {
                                $set: updateFields,
                            },
                        },
                    });
                    updatedCount++;
                }
                else {
                    const newId = new mongoose_2.Types.ObjectId();
                    bulkOperations.push({
                        insertOne: {
                            document: {
                                _id: newId,
                                tenantId: tenantObjectId,
                                categoryId: category._id,
                                title,
                                price,
                                discount_price: discount_price > 0 ? discount_price : 0,
                                cost_price: cost_price > 0 ? cost_price : 0,
                                inStock,
                                text: text || '',
                                attributes: attributesRecord,
                                characteristics: characteristicsList,
                                options: parsedOptions,
                                variants: parsedVariants,
                                hasVariantPricing,
                                imageIds: savedImageIds,
                                viewsCount: 0,
                                rating: 0,
                                reviewsCount: 0,
                                isDeleted: false,
                            },
                        },
                    });
                    productTitleToIdMap.set(titleKey, newId);
                    createdCount++;
                }
            }
            catch (err) {
                errors.push(`Qator ${rowNumber} ("${title}"): Tayyorlashda xatolik - ${err.message}`);
            }
        }
        const BATCH_SIZE = 1000;
        for (let i = 0; i < bulkOperations.length; i += BATCH_SIZE) {
            const batch = bulkOperations.slice(i, i + BATCH_SIZE);
            try {
                await this.productModel.bulkWrite(batch, { ordered: false });
            }
            catch (err) {
                this.logger.error(`Bulk write error in batch [${i} - ${i + batch.length}]:`, err);
                errors.push(`Batch [${i + 1}-${i + batch.length}] yozishda xatolik: ${err.message}`);
            }
        }
        const totalProcessed = createdCount + updatedCount;
        if (totalProcessed === 0 && errors.length > 0) {
            throw new common_1.BadRequestException({
                message: 'Mahsulotlarni import qilishda xatolik yuz berdi',
                errors,
            });
        }
        const imagesSummary = uploadedImagesCount > 0 ? `, ${uploadedImagesCount} ta rasm saqlandi` : '';
        return {
            success: true,
            message: `Mahsulotlar muvaffaqiyatli import qilindi: ${createdCount} ta yangi qo'shildi, ${updatedCount} ta yangilandi${imagesSummary}.`,
            totalProcessed,
            createdCount,
            updatedCount,
            uploadedImagesCount,
            errors,
        };
    }
    async scanPosBarcode(tenantId, barcode) {
        if (!barcode || !barcode.trim()) {
            throw new common_1.BadRequestException('Shtrix-kod kiritilmadi');
        }
        const cleanBarcode = barcode.trim();
        const tenantObjectId = new mongoose_2.Types.ObjectId(tenantId);
        const product = await this.productModel
            .findOne({
            tenantId: tenantObjectId,
            isDeleted: { $ne: true },
            $or: [
                { barcode: cleanBarcode },
                { 'variants.barcode': cleanBarcode },
                { sku: cleanBarcode },
                { 'variants.sku': cleanBarcode },
            ],
        })
            .populate('imageIds')
            .exec();
        if (!product) {
            throw new common_1.NotFoundException(`Shtrix-kod "${cleanBarcode}" bo'yicha mahsulot topilmadi`);
        }
        let matchedVariant = null;
        if (product.variants && product.variants.length > 0) {
            matchedVariant = product.variants.find((v) => v.barcode === cleanBarcode || v.sku === cleanBarcode);
        }
        const firstImage = product.imageIds?.[0]?.url || null;
        if (matchedVariant) {
            const variantPrice = matchedVariant.price ?? product.price;
            const variantStock = matchedVariant.stockCount ?? 0;
            const attrObj = {};
            if (matchedVariant.attributes) {
                if (matchedVariant.attributes instanceof Map) {
                    matchedVariant.attributes.forEach((val, key) => {
                        attrObj[key] = val;
                    });
                }
                else if (typeof matchedVariant.attributes === 'object') {
                    Object.assign(attrObj, matchedVariant.attributes);
                }
            }
            return {
                id: product._id.toString(),
                name: product.title,
                barcode: matchedVariant.barcode || product.barcode,
                sku: matchedVariant.sku || product.sku,
                price: variantPrice,
                stockCount: variantStock,
                variantId: matchedVariant._id ? matchedVariant._id.toString() : undefined,
                variantAttributes: attrObj,
                image: firstImage,
            };
        }
        return {
            id: product._id.toString(),
            name: product.title,
            barcode: product.barcode,
            sku: product.sku,
            price: product.price,
            stockCount: product.stockCount ?? 0,
            image: firstImage,
        };
    }
    async searchPosProducts(tenantId, query, limit = 20) {
        if (!query || !query.trim()) {
            return [];
        }
        const regex = new RegExp(query.trim(), 'i');
        const tenantObjectId = new mongoose_2.Types.ObjectId(tenantId);
        const products = await this.productModel
            .find({
            tenantId: tenantObjectId,
            isDeleted: { $ne: true },
            $or: [
                { title: regex },
                { barcode: regex },
                { sku: regex },
                { 'variants.barcode': regex },
                { 'variants.sku': regex },
            ],
        })
            .limit(limit)
            .populate('imageIds')
            .exec();
        const results = [];
        for (const p of products) {
            const firstImage = p.imageIds?.[0]?.url || null;
            if (p.variants && p.variants.length > 0) {
                for (const v of p.variants) {
                    const attrObj = {};
                    if (v.attributes) {
                        if (v.attributes instanceof Map) {
                            v.attributes.forEach((val, key) => {
                                attrObj[key] = val;
                            });
                        }
                        else if (typeof v.attributes === 'object') {
                            Object.assign(attrObj, v.attributes);
                        }
                    }
                    const variantName = Object.values(attrObj).length > 0
                        ? `${p.title} (${Object.values(attrObj).join(' / ')})`
                        : p.title;
                    results.push({
                        id: p._id.toString(),
                        name: variantName,
                        barcode: v.barcode || p.barcode,
                        sku: v.sku || p.sku,
                        price: v.price ?? p.price,
                        stockCount: v.stockCount ?? 0,
                        variantId: v._id ? v._id.toString() : undefined,
                        variantAttributes: attrObj,
                        image: firstImage,
                    });
                }
            }
            else {
                results.push({
                    id: p._id.toString(),
                    name: p.title,
                    barcode: p.barcode,
                    sku: p.sku,
                    price: p.price,
                    stockCount: p.stockCount ?? 0,
                    image: firstImage,
                });
            }
        }
        return results;
    }
    async reduceStockAtomic(tenantId, productId, quantity, variantId) {
        if (variantId) {
            const res = await this.productModel.updateOne({
                _id: new mongoose_2.Types.ObjectId(productId),
                tenantId: new mongoose_2.Types.ObjectId(tenantId),
                'variants._id': new mongoose_2.Types.ObjectId(variantId),
                'variants.stockCount': { $gte: quantity },
            }, { $inc: { 'variants.$.stockCount': -quantity } });
            return res.modifiedCount > 0;
        }
        else {
            const res = await this.productModel.updateOne({
                _id: new mongoose_2.Types.ObjectId(productId),
                tenantId: new mongoose_2.Types.ObjectId(tenantId),
                stockCount: { $gte: quantity },
            }, { $inc: { stockCount: -quantity } });
            return res.modifiedCount > 0;
        }
    }
    async increaseStockAtomic(tenantId, productId, quantity, variantId) {
        if (variantId) {
            const res = await this.productModel.updateOne({
                _id: new mongoose_2.Types.ObjectId(productId),
                tenantId: new mongoose_2.Types.ObjectId(tenantId),
                'variants._id': new mongoose_2.Types.ObjectId(variantId),
            }, { $inc: { 'variants.$.stockCount': quantity } });
            return res.modifiedCount > 0;
        }
        else {
            const res = await this.productModel.updateOne({
                _id: new mongoose_2.Types.ObjectId(productId),
                tenantId: new mongoose_2.Types.ObjectId(tenantId),
            }, { $inc: { stockCount: quantity } });
            return res.modifiedCount > 0;
        }
    }
};
exports.ProductService = ProductService;
exports.ProductService = ProductService = ProductService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(product_schema_1.Product.name)),
    __param(1, (0, mongoose_1.InjectModel)(search_statistic_schema_1.SearchStatistic.name)),
    __param(2, (0, mongoose_1.InjectModel)(tenant_schema_1.Tenant.name)),
    __param(3, (0, mongoose_1.InjectModel)(client_schema_1.Client.name)),
    __param(4, (0, mongoose_1.InjectModel)(category_schema_1.Category.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        client_subscription_service_1.ClientSubscriptionService,
        file_service_1.FileService])
], ProductService);
//# sourceMappingURL=product.service.js.map