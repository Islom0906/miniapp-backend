import { Response } from 'express';
import { TenantService } from './tenant.service';
import { CategoryService } from '../category/category.service';
import { ProductService } from '../product/product.service';
import { OrderService } from '../order/order.service';
import { UpdateTenantDto, CreateCurrencyRateDto } from './dto/create-tenant.dto';
import { CreateCategoryDto, UpdateCategoryDto } from '../category/dto/create-category.dto';
import { CreateProductDto, UpdateProductDto, BulkDiscountDto, BulkStockDto } from '../product/dto/create-product.dto';
import { UpdateOrderStatusDto } from '../order/dto/create-order.dto';
import { OrderItemStatus } from '../order/schemas/order.schema';
export declare class TenantAdminController {
    private readonly tenantService;
    private readonly categoryService;
    private readonly productService;
    private readonly orderService;
    constructor(tenantService: TenantService, categoryService: CategoryService, productService: ProductService, orderService: OrderService);
    getCategories(tenantId: string): Promise<any[]>;
    downloadCategoryTemplate(tenantId: string, res: Response, req: any): Promise<Response<any, Record<string, any>>>;
    importCategoriesExcel(file: Express.Multer.File, queryTenantId: string, bodyTenantId: string, req: any): Promise<{
        success: boolean;
        message: string;
        totalProcessed: number;
        createdCount: number;
        updatedCount: number;
        errors: string[];
    }>;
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
    downloadProductTemplate(tenantId: string, res: Response, req: any): Promise<Response<any, Record<string, any>>>;
    importProductsExcel(file: Express.Multer.File, queryTenantId: string, bodyTenantId: string, req: any): Promise<{
        success: boolean;
        message: string;
        totalProcessed: number;
        createdCount: number;
        updatedCount: number;
        errors: string[];
    }>;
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
    updateBulkStock(dto: BulkStockDto): Promise<{
        success: boolean;
        modifiedCount: number;
    }>;
    getProduct(id: string): Promise<import("mongoose").Document<unknown, {}, import("../product/schemas/product.schema").Product, {}, import("mongoose").DefaultSchemaOptions> & import("../product/schemas/product.schema").Product & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    updateProduct(id: string, dto: UpdateProductDto): Promise<import("mongoose").Document<unknown, {}, import("../product/schemas/product.schema").Product, {}, import("mongoose").DefaultSchemaOptions> & import("../product/schemas/product.schema").Product & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    deleteProduct(id: string): Promise<void>;
    getOrders(tenantId: string, status?: string): Promise<(import("mongoose").Document<unknown, {}, import("../order/schemas/order.schema").Order, {}, import("mongoose").DefaultSchemaOptions> & import("../order/schemas/order.schema").Order & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    getOrder(id: string): Promise<import("mongoose").Document<unknown, {}, import("../order/schemas/order.schema").Order, {}, import("mongoose").DefaultSchemaOptions> & import("../order/schemas/order.schema").Order & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    updateOrderStatus(id: string, dto: UpdateOrderStatusDto): Promise<import("mongoose").Document<unknown, {}, import("../order/schemas/order.schema").Order, {}, import("mongoose").DefaultSchemaOptions> & import("../order/schemas/order.schema").Order & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    updateOrderItemStatus(id: string, productId: string, status: OrderItemStatus): Promise<import("mongoose").Document<unknown, {}, import("../order/schemas/order.schema").Order, {}, import("mongoose").DefaultSchemaOptions> & import("../order/schemas/order.schema").Order & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    getSettings(req: any): Promise<import("mongoose").Document<unknown, {}, import("./schemas/tenant.schema").Tenant, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/tenant.schema").Tenant & {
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
    syncTelegramGroup(req: any): Promise<{
        ok: boolean;
        connected: boolean;
        telegramGroupId: number;
        telegramGroupTitle: string;
        botUsername: string;
        message: string;
    }>;
    unlinkTelegramGroup(req: any): Promise<{
        ok: boolean;
        message: string;
    }>;
    testTelegramNotification(req: any): Promise<{
        ok: boolean;
        results: any;
        message: string;
    }>;
    createCurrencyRate(req: any, dto: CreateCurrencyRateDto): Promise<import("mongoose").Document<unknown, {}, import("./schemas/currency-rate.schema").CurrencyRate, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/currency-rate.schema").CurrencyRate & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    getCurrencyRateHistory(req: any): Promise<(import("mongoose").Document<unknown, {}, import("./schemas/currency-rate.schema").CurrencyRate, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/currency-rate.schema").CurrencyRate & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
}
