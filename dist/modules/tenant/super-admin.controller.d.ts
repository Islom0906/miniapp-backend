import { TenantService } from './tenant.service';
import { CreateTenantWithAdminDto, UpdateTenantWithAdminDto } from './dto/create-tenant.dto';
export declare class SuperAdminController {
    private readonly tenantService;
    constructor(tenantService: TenantService);
    createTenantWithAdmin(dto: CreateTenantWithAdminDto): Promise<import("mongoose").Document<unknown, {}, import("./schemas/tenant.schema").Tenant, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/tenant.schema").Tenant & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    findAllTenants(): Promise<(import("mongoose").Document<unknown, {}, import("./schemas/tenant.schema").Tenant, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/tenant.schema").Tenant & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    getTenantsCards(): Promise<{
        platformStats: {
            totalTenants: number;
            activeTenants: number;
            pausedTenants: number;
            expiredTenants: number;
            totalRevenue: any;
            totalOrders: number;
            totalClients: number;
        };
        tenants: {
            id: string;
            name: string;
            ownerName: string;
            botUsername: string;
            subscriptionStatus: "ACTIVE" | "PAUSED" | "EXPIRED";
            createdAt: Date;
            stats: {
                totalRevenue: any;
                totalOrders: number;
                totalClients: number;
                pendingOrders: number;
            };
        }[];
    }>;
    getTenantDashboard(tenantId: string, from?: string, to?: string): Promise<{
        tenant: {
            id: string;
            name: string;
            ownerName: string;
            botUsername: string;
            subscriptionStatus: "ACTIVE" | "PAUSED" | "EXPIRED";
            createdAt: Date;
        };
        dashboard: {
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
        };
    }>;
    updateStatus(id: string, status: 'ACTIVE' | 'PAUSED' | 'EXPIRED'): Promise<import("mongoose").Document<unknown, {}, import("./schemas/tenant.schema").Tenant, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/tenant.schema").Tenant & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    updateTenant(id: string, dto: UpdateTenantWithAdminDto): Promise<import("mongoose").Document<unknown, {}, import("./schemas/tenant.schema").Tenant, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/tenant.schema").Tenant & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    deleteTenant(id: string): Promise<void>;
}
