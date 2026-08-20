import { Model, Types } from 'mongoose';
import { OrderDocument } from '../order/schemas/order.schema';
import { ClientDocument } from '../client/schemas/client.schema';
import { Product, ProductDocument } from '../product/schemas/product.schema';
import { SearchStatistic, SearchStatisticDocument } from '../product/schemas/search-statistic.schema';
export declare class DashboardService {
    private readonly orderModel;
    private readonly clientModel;
    private readonly productModel;
    private readonly searchStatisticModel;
    constructor(orderModel: Model<OrderDocument>, clientModel: Model<ClientDocument>, productModel: Model<ProductDocument>, searchStatisticModel: Model<SearchStatisticDocument>);
    getStats(tenantId: string, from?: string, to?: string): Promise<{
        kpis: {
            totalRevenue: any;
            totalCost: any;
            netProfit: number;
            totalOrders: number;
            averageOrderValue: number;
            totalClients: number;
            pendingOrdersCount: number;
        };
        revenueTrend: any[];
        statusDistribution: {
            status: any;
            count: any;
        }[];
        topProducts: any[];
        topClients: any[];
        popularSearches: (import("mongoose").Document<unknown, {}, import("mongoose").Document<unknown, {}, SearchStatistic, {}, import("mongoose").DefaultSchemaOptions> & SearchStatistic & {
            _id: Types.ObjectId;
        } & {
            __v: number;
        } & {
            id: string;
        }, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").Document<unknown, {}, SearchStatistic, {}, import("mongoose").DefaultSchemaOptions> & SearchStatistic & {
            _id: Types.ObjectId;
        } & {
            __v: number;
        } & {
            id: string;
        } & Required<{
            _id: Types.ObjectId;
        }>)[];
        popularProducts: (import("mongoose").Document<unknown, {}, import("mongoose").Document<unknown, {}, Product, {}, import("mongoose").DefaultSchemaOptions> & Product & {
            _id: Types.ObjectId;
        } & {
            __v: number;
        } & {
            id: string;
        }, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").Document<unknown, {}, Product, {}, import("mongoose").DefaultSchemaOptions> & Product & {
            _id: Types.ObjectId;
        } & {
            __v: number;
        } & {
            id: string;
        } & Required<{
            _id: Types.ObjectId;
        }>)[];
    }>;
    getPopularSearches(tenantId: string, limit?: number): Promise<SearchStatistic[]>;
    getPopularProducts(tenantId: string, limit?: number): Promise<Product[]>;
    togglePopularSearch(id: string, tenantId: string): Promise<SearchStatistic>;
    updatePopularSearch(id: string, tenantId: string, isActive: boolean): Promise<SearchStatistic>;
}
