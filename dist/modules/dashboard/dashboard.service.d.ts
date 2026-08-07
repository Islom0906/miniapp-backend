import { Model } from 'mongoose';
import { OrderDocument } from '../order/schemas/order.schema';
import { ClientDocument } from '../client/schemas/client.schema';
import { ProductDocument } from '../product/schemas/product.schema';
export declare class DashboardService {
    private readonly orderModel;
    private readonly clientModel;
    private readonly productModel;
    constructor(orderModel: Model<OrderDocument>, clientModel: Model<ClientDocument>, productModel: Model<ProductDocument>);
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
