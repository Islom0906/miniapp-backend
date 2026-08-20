import { DashboardService } from './dashboard.service';
import { UpdateSearchStatisticDto } from './dto/update-search-statistic.dto';
export declare class DashboardController {
    private readonly dashboardService;
    constructor(dashboardService: DashboardService);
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
        popularSearches: (import("mongoose").Document<unknown, {}, import("mongoose").Document<unknown, {}, import("../product/schemas/search-statistic.schema").SearchStatistic, {}, import("mongoose").DefaultSchemaOptions> & import("../product/schemas/search-statistic.schema").SearchStatistic & {
            _id: import("mongoose").Types.ObjectId;
        } & {
            __v: number;
        } & {
            id: string;
        }, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").Document<unknown, {}, import("../product/schemas/search-statistic.schema").SearchStatistic, {}, import("mongoose").DefaultSchemaOptions> & import("../product/schemas/search-statistic.schema").SearchStatistic & {
            _id: import("mongoose").Types.ObjectId;
        } & {
            __v: number;
        } & {
            id: string;
        } & Required<{
            _id: import("mongoose").Types.ObjectId;
        }>)[];
        popularProducts: (import("mongoose").Document<unknown, {}, import("mongoose").Document<unknown, {}, import("../product/schemas/product.schema").Product, {}, import("mongoose").DefaultSchemaOptions> & import("../product/schemas/product.schema").Product & {
            _id: import("mongoose").Types.ObjectId;
        } & {
            __v: number;
        } & {
            id: string;
        }, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").Document<unknown, {}, import("../product/schemas/product.schema").Product, {}, import("mongoose").DefaultSchemaOptions> & import("../product/schemas/product.schema").Product & {
            _id: import("mongoose").Types.ObjectId;
        } & {
            __v: number;
        } & {
            id: string;
        } & Required<{
            _id: import("mongoose").Types.ObjectId;
        }>)[];
    }>;
    getPopularSearches(tenantId: string, limit?: string): Promise<import("../product/schemas/search-statistic.schema").SearchStatistic[]>;
    getPopularProducts(tenantId: string, limit?: string): Promise<import("../product/schemas/product.schema").Product[]>;
    togglePopularSearch(id: string, tenantId: string): Promise<import("../product/schemas/search-statistic.schema").SearchStatistic>;
    updatePopularSearch(id: string, updateSearchStatisticDto: UpdateSearchStatisticDto, tenantId: string): Promise<import("../product/schemas/search-statistic.schema").SearchStatistic>;
}
