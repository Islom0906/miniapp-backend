import { ProductService } from './product.service';
export declare class ProductPublicController {
    private readonly productService;
    constructor(productService: ProductService);
    findAll(tenantId: string, categoryId?: string, minPrice?: string, maxPrice?: string, search?: string, allQueries?: Record<string, string>): Promise<(import("mongoose").Document<unknown, {}, import("./schemas/product.schema").Product, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/product.schema").Product & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    getPriceRange(tenantId: string, categoryId?: string): Promise<{
        minPrice: number;
        maxPrice: number;
    }>;
    getFilters(tenantId: string, categoryId?: string): Promise<Record<string, string[]>>;
    findOne(id: string): Promise<import("mongoose").Document<unknown, {}, import("./schemas/product.schema").Product, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/product.schema").Product & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
}
