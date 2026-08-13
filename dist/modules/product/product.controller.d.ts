import { ProductService } from './product.service';
import { CreateProductDto, UpdateProductDto, BulkDiscountDto } from './dto/create-product.dto';
export declare class ProductController {
    private readonly productService;
    constructor(productService: ProductService);
    findAll(tenantId: string, categoryId?: string, minPrice?: string, maxPrice?: string, search?: string, page?: string, limit?: string, allQueries?: Record<string, string>): Promise<{
        data: import("./schemas/product.schema").ProductDocument[];
        pagination: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    create(createProductDto: CreateProductDto): Promise<import("mongoose").Document<unknown, {}, import("./schemas/product.schema").Product, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/product.schema").Product & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    getPriceRange(tenantId: string, categoryId?: string): Promise<{
        minPrice: number;
        maxPrice: number;
    }>;
    getFilters(tenantId: string, categoryId?: string): Promise<Record<string, string[]>>;
    applyBulkDiscount(bulkDiscountDto: BulkDiscountDto): Promise<{
        success: boolean;
        modifiedCount: number;
    }>;
    findOne(id: string): Promise<import("mongoose").Document<unknown, {}, import("./schemas/product.schema").Product, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/product.schema").Product & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    update(id: string, updateProductDto: UpdateProductDto): Promise<import("mongoose").Document<unknown, {}, import("./schemas/product.schema").Product, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/product.schema").Product & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    remove(id: string): Promise<void>;
}
