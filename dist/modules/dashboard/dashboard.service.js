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
exports.DashboardService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const order_schema_1 = require("../order/schemas/order.schema");
const client_schema_1 = require("../client/schemas/client.schema");
const product_schema_1 = require("../product/schemas/product.schema");
const search_statistic_schema_1 = require("../product/schemas/search-statistic.schema");
let DashboardService = class DashboardService {
    constructor(orderModel, clientModel, productModel, searchStatisticModel) {
        this.orderModel = orderModel;
        this.clientModel = clientModel;
        this.productModel = productModel;
        this.searchStatisticModel = searchStatisticModel;
    }
    async getStats(tenantId, from, to) {
        const tenantObjectId = new mongoose_2.Types.ObjectId(tenantId);
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        thirtyDaysAgo.setHours(0, 0, 0, 0);
        let fromDate = thirtyDaysAgo;
        if (from) {
            const parsedFrom = new Date(from);
            if (!isNaN(parsedFrom.getTime())) {
                fromDate = parsedFrom;
                fromDate.setHours(0, 0, 0, 0);
            }
        }
        let toDate = new Date();
        if (to) {
            const parsedTo = new Date(to);
            if (!isNaN(parsedTo.getTime())) {
                toDate = parsedTo;
                toDate.setHours(23, 59, 59, 999);
            }
        }
        else {
            toDate.setHours(23, 59, 59, 999);
        }
        const dateRangeFilter = {
            createdAt: { $gte: fromDate, $lte: toDate },
        };
        const [revenueResult, totalOrders, totalClients, pendingOrdersCount, revenueTrend, statusDistributionResult, topProducts, topClientsResult, popularSearches, popularProducts,] = await Promise.all([
            this.orderModel.aggregate([
                {
                    $match: {
                        tenantId: tenantObjectId,
                        isDeleted: { $ne: true },
                        status: { $in: ['CONFIRMED', 'SHIPPING', 'DELIVERED'] },
                        ...dateRangeFilter,
                    },
                },
                {
                    $group: {
                        _id: null,
                        totalRevenue: { $sum: '$totalPrice' },
                        totalCost: {
                            $sum: {
                                $reduce: {
                                    input: '$items',
                                    initialValue: 0,
                                    in: { $add: ['$$value', { $multiply: [{ $ifNull: ['$$this.cost_price', 0] }, '$$this.quantity'] }] },
                                },
                            },
                        },
                    },
                },
            ]),
            this.orderModel.countDocuments({
                tenantId: tenantObjectId,
                isDeleted: { $ne: true },
                ...dateRangeFilter,
            }),
            this.clientModel.countDocuments({
                tenantId: tenantObjectId,
                isActive: true,
            }),
            this.orderModel.countDocuments({
                tenantId: tenantObjectId,
                status: order_schema_1.OrderStatus.NEW,
                isDeleted: { $ne: true },
                ...dateRangeFilter,
            }),
            this.orderModel.aggregate([
                {
                    $match: {
                        tenantId: tenantObjectId,
                        isDeleted: { $ne: true },
                        status: { $in: ['CONFIRMED', 'SHIPPING', 'DELIVERED'] },
                        ...dateRangeFilter,
                    },
                },
                {
                    $group: {
                        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
                        revenue: { $sum: '$totalPrice' },
                        ordersCount: { $sum: 1 },
                    },
                },
                { $sort: { _id: 1 } },
            ]),
            this.orderModel.aggregate([
                {
                    $match: {
                        tenantId: tenantObjectId,
                        isDeleted: { $ne: true },
                        ...dateRangeFilter,
                    },
                },
                {
                    $group: {
                        _id: '$status',
                        count: { $sum: 1 },
                    },
                },
            ]),
            this.orderModel.aggregate([
                {
                    $match: {
                        tenantId: tenantObjectId,
                        isDeleted: { $ne: true },
                        status: { $in: ['CONFIRMED', 'SHIPPING', 'DELIVERED'] },
                        ...dateRangeFilter,
                    },
                },
                { $unwind: '$items' },
                {
                    $group: {
                        _id: '$items.productId',
                        totalSold: { $sum: '$items.quantity' },
                        revenue: { $sum: { $multiply: ['$items.quantity', '$items.price'] } },
                    },
                },
                { $sort: { totalSold: -1 } },
                { $limit: 5 },
                {
                    $lookup: {
                        from: 'products',
                        localField: '_id',
                        foreignField: '_id',
                        as: 'productInfo',
                    },
                },
                { $unwind: '$productInfo' },
                {
                    $project: {
                        _id: 1,
                        title: '$productInfo.title',
                        totalSold: 1,
                        revenue: 1,
                    },
                },
            ]),
            this.orderModel.aggregate([
                {
                    $match: {
                        tenantId: tenantObjectId,
                        isDeleted: { $ne: true },
                        status: { $in: ['CONFIRMED', 'SHIPPING', 'DELIVERED'] },
                        ...dateRangeFilter,
                    },
                },
                {
                    $group: {
                        _id: '$clientId',
                        ordersCount: { $sum: 1 },
                        totalSpent: { $sum: '$totalPrice' },
                    },
                },
                { $sort: { totalSpent: -1 } },
                { $limit: 5 },
                {
                    $lookup: {
                        from: 'clients',
                        localField: '_id',
                        foreignField: '_id',
                        as: 'clientInfo',
                    },
                },
                { $unwind: '$clientInfo' },
                {
                    $project: {
                        _id: 1,
                        fullName: '$clientInfo.fullName',
                        phone: '$clientInfo.phone',
                        ordersCount: 1,
                        totalSpent: 1,
                    },
                },
            ]),
            this.searchStatisticModel
                .find({ tenantId: tenantObjectId })
                .sort({ count: -1 })
                .limit(5)
                .lean()
                .exec(),
            this.productModel
                .find({
                tenantId: tenantObjectId,
                isDeleted: { $ne: true },
                viewsCount: { $gt: 0 },
            })
                .sort({ viewsCount: -1 })
                .limit(5)
                .populate('imageIds', 'url name storedName')
                .lean()
                .exec(),
        ]);
        const totalRevenue = revenueResult[0]?.totalRevenue || 0;
        const totalCost = revenueResult[0]?.totalCost || 0;
        const netProfit = totalRevenue - totalCost;
        const averageOrderValue = totalOrders > 0 ? parseFloat((totalRevenue / totalOrders).toFixed(2)) : 0;
        const diffTime = Math.abs(toDate.getTime() - fromDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        const safeDiffDays = Math.min(diffDays, 365);
        const trendMap = new Map(revenueTrend.map(item => [item._id, item]));
        const formattedTrend = [];
        for (let i = safeDiffDays - 1; i >= 0; i--) {
            const date = new Date(toDate);
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            const existing = trendMap.get(dateStr);
            formattedTrend.push({
                date: dateStr,
                revenue: existing ? existing.revenue : 0,
                ordersCount: existing ? existing.ordersCount : 0,
            });
        }
        const statusDistribution = statusDistributionResult.map(item => ({
            status: item._id,
            count: item.count,
        }));
        return {
            kpis: {
                totalRevenue,
                totalCost,
                netProfit,
                totalOrders,
                averageOrderValue,
                totalClients,
                pendingOrdersCount,
            },
            revenueTrend: formattedTrend,
            statusDistribution,
            topProducts,
            topClients: topClientsResult,
            popularSearches,
            popularProducts,
        };
    }
    async getPopularSearches(tenantId, limit = 10) {
        return this.searchStatisticModel
            .find({ tenantId: new mongoose_2.Types.ObjectId(tenantId) })
            .sort({ count: -1 })
            .limit(limit)
            .lean()
            .exec();
    }
    async getPopularProducts(tenantId, limit = 10) {
        return this.productModel
            .find({
            tenantId: new mongoose_2.Types.ObjectId(tenantId),
            isDeleted: { $ne: true },
            viewsCount: { $gt: 0 },
        })
            .sort({ viewsCount: -1 })
            .limit(limit)
            .populate('imageIds', 'url name storedName')
            .lean()
            .exec();
    }
    async togglePopularSearch(id, tenantId) {
        if (!mongoose_2.Types.ObjectId.isValid(id)) {
            throw new common_1.BadRequestException('Invalid search statistic ID');
        }
        const statistic = await this.searchStatisticModel
            .findOne({ _id: id, tenantId: new mongoose_2.Types.ObjectId(tenantId) })
            .exec();
        if (!statistic) {
            throw new common_1.NotFoundException(`Search statistic with ID ${id} not found`);
        }
        statistic.isActive = statistic.isActive === false ? true : false;
        await statistic.save();
        return statistic;
    }
    async updatePopularSearch(id, tenantId, isActive) {
        if (!mongoose_2.Types.ObjectId.isValid(id)) {
            throw new common_1.BadRequestException('Invalid search statistic ID');
        }
        if (typeof isActive !== 'boolean') {
            throw new common_1.BadRequestException('isActive must be a boolean');
        }
        const statistic = await this.searchStatisticModel
            .findOneAndUpdate({ _id: id, tenantId: new mongoose_2.Types.ObjectId(tenantId) }, { $set: { isActive } }, { new: true })
            .exec();
        if (!statistic) {
            throw new common_1.NotFoundException(`Search statistic with ID ${id} not found`);
        }
        return statistic;
    }
};
exports.DashboardService = DashboardService;
exports.DashboardService = DashboardService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(order_schema_1.Order.name)),
    __param(1, (0, mongoose_1.InjectModel)(client_schema_1.Client.name)),
    __param(2, (0, mongoose_1.InjectModel)(product_schema_1.Product.name)),
    __param(3, (0, mongoose_1.InjectModel)(search_statistic_schema_1.SearchStatistic.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model])
], DashboardService);
//# sourceMappingURL=dashboard.service.js.map