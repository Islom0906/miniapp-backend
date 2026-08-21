import { TenantService } from './tenant.service';
import { ProductService } from '../product/product.service';
import { OrderService } from '../order/order.service';
import { CreateOrderDto, CreateOrderFromBasketDto } from '../order/dto/create-order.dto';
import { PartnerService } from '../partner/partner.service';
export declare class StorefrontInitController {
    private readonly tenantService;
    private readonly partnerService;
    constructor(tenantService: TenantService, partnerService: PartnerService);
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
            address: string;
            lat: number;
            lng: number;
            modes: string;
            lightHex: string;
            darkHex: string;
            navbars: string;
            cards: string;
            catalogs: string;
        };
        partners: (import("mongoose").Document<unknown, {}, import("../partner/schemas/partner.schema").Partner, {}, import("mongoose").DefaultSchemaOptions> & import("../partner/schemas/partner.schema").Partner & {
            _id: import("mongoose").Types.ObjectId;
        } & {
            __v: number;
        } & {
            id: string;
        })[];
    }>;
}
export declare class StorefrontOrdersController {
    private readonly orderService;
    constructor(orderService: OrderService);
    placeOrder(req: any, dto: CreateOrderDto): Promise<import("mongoose").Document<unknown, {}, import("../order/schemas/order.schema").Order, {}, import("mongoose").DefaultSchemaOptions> & import("../order/schemas/order.schema").Order & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    placeOrderFromBasket(req: any, dto: CreateOrderFromBasketDto): Promise<import("mongoose").Document<unknown, {}, import("../order/schemas/order.schema").Order, {}, import("mongoose").DefaultSchemaOptions> & import("../order/schemas/order.schema").Order & {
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
}
export declare class StorefrontPopularSearchesController {
    private readonly productService;
    constructor(productService: ProductService);
    getPopularSearches(tenantId: string, limit?: string): Promise<(import("mongoose").Document<unknown, {}, import("../product/schemas/search-statistic.schema").SearchStatistic, {}, import("mongoose").DefaultSchemaOptions> & import("../product/schemas/search-statistic.schema").SearchStatistic & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
}
