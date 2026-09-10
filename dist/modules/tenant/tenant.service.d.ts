import { OnApplicationBootstrap } from '@nestjs/common';
import { Model, Types } from 'mongoose';
import { TenantDocument } from './schemas/tenant.schema';
import { UserDocument } from '../../user/user.model';
import { CreateTenantDto, CreateTenantWithAdminDto, UpdateTenantDto, UpdateTenantWithAdminDto } from './dto/create-tenant.dto';
import { TelegramService } from '../telegram/telegram.service';
import { OrderDocument } from '../order/schemas/order.schema';
import { ClientDocument } from '../client/schemas/client.schema';
import { DashboardService } from '../dashboard/dashboard.service';
import { CurrencyRateDocument } from './schemas/currency-rate.schema';
export declare class TenantService implements OnApplicationBootstrap {
    private readonly tenantModel;
    private readonly userModel;
    private readonly orderModel;
    private readonly clientModel;
    private readonly currencyRateModel;
    private readonly telegramService;
    private readonly dashboardService;
    private readonly logger;
    constructor(tenantModel: Model<TenantDocument>, userModel: Model<UserDocument>, orderModel: Model<OrderDocument>, clientModel: Model<ClientDocument>, currencyRateModel: Model<CurrencyRateDocument>, telegramService: TelegramService, dashboardService: DashboardService);
    onApplicationBootstrap(): Promise<void>;
    create(createTenantDto: CreateTenantDto): Promise<TenantDocument>;
    createWithAdmin(dto: CreateTenantWithAdminDto): Promise<TenantDocument>;
    updateWithAdmin(id: string, dto: UpdateTenantWithAdminDto): Promise<TenantDocument>;
    update(id: string, updateTenantDto: UpdateTenantDto): Promise<TenantDocument>;
    updateStatus(id: string, status: 'ACTIVE' | 'PAUSED' | 'EXPIRED'): Promise<TenantDocument>;
    findAll(): Promise<TenantDocument[]>;
    findOne(id: string): Promise<TenantDocument>;
    remove(id: string): Promise<void>;
    getTenantsWithStats(): Promise<{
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
                _id: Types.ObjectId;
            } & {
                __v: number;
            } & {
                id: string;
            }, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").Document<unknown, {}, import("../product/schemas/search-statistic.schema").SearchStatistic, {}, import("mongoose").DefaultSchemaOptions> & import("../product/schemas/search-statistic.schema").SearchStatistic & {
                _id: Types.ObjectId;
            } & {
                __v: number;
            } & {
                id: string;
            } & Required<{
                _id: Types.ObjectId;
            }>)[];
            popularProducts: (import("mongoose").Document<unknown, {}, import("mongoose").Document<unknown, {}, import("../product/schemas/product.schema").Product, {}, import("mongoose").DefaultSchemaOptions> & import("../product/schemas/product.schema").Product & {
                _id: Types.ObjectId;
            } & {
                __v: number;
            } & {
                id: string;
            }, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").Document<unknown, {}, import("../product/schemas/product.schema").Product, {}, import("mongoose").DefaultSchemaOptions> & import("../product/schemas/product.schema").Product & {
                _id: Types.ObjectId;
            } & {
                __v: number;
            } & {
                id: string;
            } & Required<{
                _id: Types.ObjectId;
            }>)[];
        };
    }>;
    getActiveRate(tenantId: string): Promise<number>;
    createCurrencyRate(tenantId: string, rate: number): Promise<CurrencyRateDocument>;
    getCurrencyRateHistory(tenantId: string): Promise<CurrencyRateDocument[]>;
    syncTelegramGroup(tenantId: string): Promise<{
        ok: boolean;
        connected: boolean;
        telegramGroupId: number;
        telegramGroupTitle: string;
        botUsername: string;
        message: string;
    }>;
    unlinkTelegramGroup(tenantId: string): Promise<{
        ok: boolean;
        message: string;
    }>;
    testTelegramNotification(tenantId: string): Promise<{
        ok: boolean;
        results: any;
        message: string;
    }>;
}
