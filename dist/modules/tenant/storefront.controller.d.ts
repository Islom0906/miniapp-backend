import { TenantService } from './tenant.service';
import { CategoryService } from '../category/category.service';
import { ProductService } from '../product/product.service';
import { OrderService } from '../order/order.service';
import { CreateOrderDto } from '../order/dto/create-order.dto';
export declare class StorefrontController {
    private readonly tenantService;
    private readonly categoryService;
    private readonly productService;
    private readonly orderService;
    constructor(tenantService: TenantService, categoryService: CategoryService, productService: ProductService, orderService: OrderService);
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
        categories: (import("mongoose").Document<unknown, {}, import("../category/schemas/category.schema").Category, {}, import("mongoose").DefaultSchemaOptions> & import("../category/schemas/category.schema").Category & {
            _id: import("mongoose").Types.ObjectId;
        } & {
            __v: number;
        } & {
            id: string;
        })[];
    }>;
    searchProducts(tenantId: string, categoryId?: string, minPrice?: string, maxPrice?: string, search?: string, allQueries?: Record<string, string>): Promise<(import("mongoose").Document<unknown, {}, import("../product/schemas/product.schema").Product, {}, import("mongoose").DefaultSchemaOptions> & import("../product/schemas/product.schema").Product & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    placeOrder(dto: CreateOrderDto): Promise<import("mongoose").Document<unknown, {}, import("../order/schemas/order.schema").Order, {}, import("mongoose").DefaultSchemaOptions> & import("../order/schemas/order.schema").Order & {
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
