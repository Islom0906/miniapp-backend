import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Order, OrderDocument, OrderStatus } from '../order/schemas/order.schema';
import { Client, ClientDocument } from '../client/schemas/client.schema';
import { Product, ProductDocument } from '../product/schemas/product.schema';
import { SearchStatistic, SearchStatisticDocument } from '../product/schemas/search-statistic.schema';

@Injectable()
export class DashboardService {
  constructor(
    @InjectModel(Order.name) private readonly orderModel: Model<OrderDocument>,
    @InjectModel(Client.name) private readonly clientModel: Model<ClientDocument>,
    @InjectModel(Product.name) private readonly productModel: Model<ProductDocument>,
    @InjectModel(SearchStatistic.name) private readonly searchStatisticModel: Model<SearchStatisticDocument>,
  ) {}

  async getStats(tenantId: string, from?: string, to?: string) {
    const tenantObjectId = new Types.ObjectId(tenantId);

    // Parse 'from' and 'to' dates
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
    } else {
      toDate.setHours(23, 59, 59, 999);
    }

    // Date range filter
    const dateRangeFilter = {
      createdAt: { $gte: fromDate, $lte: toDate },
    };

    // Concurrently run all dashboard aggregations and queries
    const [
      revenueResult,
      totalOrders,
      totalClients,
      pendingOrdersCount,
      revenueTrend,
      statusDistributionResult,
      topProducts,
      topClientsResult,
      popularSearches,
      popularProducts,
    ] = await Promise.all([
      // 1. Revenue & Cost KPI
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

      // 2. Total Orders
      this.orderModel.countDocuments({
        tenantId: tenantObjectId,
        isDeleted: { $ne: true },
        ...dateRangeFilter,
      }),

      // 3. Active Clients
      this.clientModel.countDocuments({
        tenantId: tenantObjectId,
        isActive: true,
      }),

      // 4. Pending Orders
      this.orderModel.countDocuments({
        tenantId: tenantObjectId,
        status: OrderStatus.NEW,
        isDeleted: { $ne: true },
        ...dateRangeFilter,
      }),

      // 5. Revenue Trend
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

      // 6. Status Distribution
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

      // 7. Top 5 Best Selling Products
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

      // 8. Top 5 Spending Clients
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

      // 9. Popular Searches
      this.searchStatisticModel
        .find({ tenantId: tenantObjectId })
        .sort({ count: -1 })
        .limit(5)
        .lean()
        .exec(),

      // 10. Most Viewed Products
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

    // Fill missing dates in trend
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

  async getPopularSearches(tenantId: string, limit = 10): Promise<any[]> {
    return this.searchStatisticModel
      .find({ tenantId: new Types.ObjectId(tenantId) })
      .sort({ count: -1 })
      .limit(limit)
      .lean()
      .exec();
  }

  async getPopularProducts(tenantId: string, limit = 10): Promise<any[]> {
    return this.productModel
      .find({
        tenantId: new Types.ObjectId(tenantId),
        isDeleted: { $ne: true },
        viewsCount: { $gt: 0 },
      })
      .sort({ viewsCount: -1 })
      .limit(limit)
      .populate('imageIds', 'url name storedName')
      .lean()
      .exec();
  }


  async togglePopularSearch(id: string, tenantId: string): Promise<SearchStatistic> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid search statistic ID');
    }

    const statistic = await this.searchStatisticModel
      .findOne({ _id: id, tenantId: new Types.ObjectId(tenantId) })
      .exec();

    if (!statistic) {
      throw new NotFoundException(`Search statistic with ID ${id} not found`);
    }

    statistic.isActive = statistic.isActive === false ? true : false;
    await statistic.save();

    return statistic;
  }

  async updatePopularSearch(id: string, tenantId: string, isActive: boolean): Promise<SearchStatistic> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid search statistic ID');
    }

    if (typeof isActive !== 'boolean') {
      throw new BadRequestException('isActive must be a boolean');
    }

    const statistic = await this.searchStatisticModel
      .findOneAndUpdate(
        { _id: id, tenantId: new Types.ObjectId(tenantId) },
        { $set: { isActive } },
        { new: true }
      )
      .exec();

    if (!statistic) {
      throw new NotFoundException(`Search statistic with ID ${id} not found`);
    }

    return statistic;
  }
}
