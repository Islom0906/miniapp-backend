import { DashboardService } from './dashboard.service';
export declare class DashboardController {
    private readonly dashboardService;
    constructor(dashboardService: DashboardService);
    getStats(tenantId: string, from?: string, to?: string): Promise<{
        kpis: {
            totalRevenue: any;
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
    }>;
}
