import { TenantService } from './tenant.service';
import { ProductService } from '../product/product.service';
import { OrderService } from '../order/order.service';
import { CreateOrderDto } from '../order/dto/create-order.dto';
export declare class StorefrontController {
    private readonly tenantService;
    private readonly productService;
    private readonly orderService;
    constructor(tenantService: TenantService, productService: ProductService, orderService: OrderService);
    init(tenantId: string): Promise<{
        tenant: {
            id: import("mongoose").Types.ObjectId;
            name: string;
            logo: import("mongoose").Types.ObjectId;
            botUsername: string;
            subscriptionStatus: "ACTIVE";
            about: string;
            advantages: import("./schemas/tenant.schema").Advantage[];
            phone: string;
            instagram: string;
            telegram: string;
            facebook: string;
            tiktok: string;
            youtube: string;
        };
    }>;
    placeOrder(req: any, dto: CreateOrderDto): Promise<import("mongoose").Document<unknown, {}, import("../order/schemas/order.schema").Order, {}, import("mongoose").DefaultSchemaOptions> & import("../order/schemas/order.schema").Order & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    findClientOrders(req: any, status?: string): Promise<(import("mongoose").Document<unknown, {}, import("../order/schemas/order.schema").Order, {}, import("mongoose").DefaultSchemaOptions> & import("../order/schemas/order.schema").Order & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    cancelOrder(id: string, req: any): Promise<import("mongoose").Document<unknown, {}, import("../order/schemas/order.schema").Order, {}, import("mongoose").DefaultSchemaOptions> & import("../order/schemas/order.schema").Order & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    cancelOrderItem(id: string, productId: string, req: any): Promise<import("mongoose").Document<unknown, {}, import("../order/schemas/order.schema").Order, {}, import("mongoose").DefaultSchemaOptions> & import("../order/schemas/order.schema").Order & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    getPopularSearches(tenantId: string, limit?: string): Promise<(import("mongoose").Document<unknown, {}, import("../product/schemas/search-statistic.schema").SearchStatistic, {}, import("mongoose").DefaultSchemaOptions> & import("../product/schemas/search-statistic.schema").SearchStatistic & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
}
