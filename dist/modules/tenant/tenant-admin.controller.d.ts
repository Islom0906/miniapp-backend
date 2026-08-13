import { TenantService } from './tenant.service';
import { CategoryService } from '../category/category.service';
import { ProductService } from '../product/product.service';
import { OrderService } from '../order/order.service';
import { UpdateTenantDto } from './dto/create-tenant.dto';
import { CreateCategoryDto, UpdateCategoryDto } from '../category/dto/create-category.dto';
import { CreateProductDto, UpdateProductDto, BulkDiscountDto } from '../product/dto/create-product.dto';
export declare class TenantAdminController {
    private readonly tenantService;
    private readonly categoryService;
    private readonly productService;
    private readonly orderService;
    constructor(tenantService: TenantService, categoryService: CategoryService, productService: ProductService, orderService: OrderService);
    getCategories(tenantId: string): Promise<(import("mongoose").Document<unknown, {}, import("../category/schemas/category.schema").Category, {}, import("mongoose").DefaultSchemaOptions> & import("../category/schemas/category.schema").Category & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    createCategory(dto: CreateCategoryDto): Promise<import("mongoose").Document<unknown, {}, import("../category/schemas/category.schema").Category, {}, import("mongoose").DefaultSchemaOptions> & import("../category/schemas/category.schema").Category & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    updateCategory(id: string, dto: UpdateCategoryDto): Promise<import("mongoose").Document<unknown, {}, import("../category/schemas/category.schema").Category, {}, import("mongoose").DefaultSchemaOptions> & import("../category/schemas/category.schema").Category & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    deleteCategory(id: string): Promise<void>;
    getProducts(tenantId: string): Promise<(import("mongoose").Document<unknown, {}, import("../product/schemas/product.schema").Product, {}, import("mongoose").DefaultSchemaOptions> & import("../product/schemas/product.schema").Product & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    createProduct(dto: CreateProductDto): Promise<import("mongoose").Document<unknown, {}, import("../product/schemas/product.schema").Product, {}, import("mongoose").DefaultSchemaOptions> & import("../product/schemas/product.schema").Product & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    applyBulkDiscount(dto: BulkDiscountDto): Promise<{
        success: boolean;
        modifiedCount: number;
    }>;
    updateProduct(id: string, dto: UpdateProductDto): Promise<import("mongoose").Document<unknown, {}, import("../product/schemas/product.schema").Product, {}, import("mongoose").DefaultSchemaOptions> & import("../product/schemas/product.schema").Product & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    deleteProduct(id: string): Promise<void>;
    getOrders(tenantId: string): Promise<(import("mongoose").Document<unknown, {}, import("../order/schemas/order.schema").Order, {}, import("mongoose").DefaultSchemaOptions> & import("../order/schemas/order.schema").Order & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    updateOrderStatus(id: string, status: any): Promise<import("mongoose").Document<unknown, {}, import("../order/schemas/order.schema").Order, {}, import("mongoose").DefaultSchemaOptions> & import("../order/schemas/order.schema").Order & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    updateSettings(req: any, dto: UpdateTenantDto): Promise<import("mongoose").Document<unknown, {}, import("./schemas/tenant.schema").Tenant, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/tenant.schema").Tenant & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
}
