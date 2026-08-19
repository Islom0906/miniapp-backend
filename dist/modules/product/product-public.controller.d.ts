import { ProductService } from './product.service';
export declare class ProductPublicController {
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
    getPriceRange(tenantId: string, categoryId?: string): Promise<{
        minPrice: number;
        maxPrice: number;
    }>;
    getFilters(tenantId: string, categoryId?: string, includeCounts?: string): Promise<Record<string, string[]> | Record<string, {
        value: string;
        count: number;
    }[]>>;
    findOne(id: string): Promise<import("mongoose").Document<unknown, {}, import("./schemas/product.schema").Product, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/product.schema").Product & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
}
