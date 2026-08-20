import { Model } from 'mongoose';
import { ProductDocument } from './schemas/product.schema';
import { CreateProductDto, UpdateProductDto } from './dto/create-product.dto';
import { SearchStatisticDocument } from './schemas/search-statistic.schema';
export declare class ProductService {
    private readonly productModel;
    private readonly searchStatisticModel;
    private readonly logger;
    constructor(productModel: Model<ProductDocument>, searchStatisticModel: Model<SearchStatisticDocument>);
    create(createProductDto: CreateProductDto): Promise<ProductDocument>;
    update(id: string, updateProductDto: UpdateProductDto): Promise<ProductDocument>;
    findOne(id: string): Promise<ProductDocument>;
    remove(id: string): Promise<void>;
    search(tenantId: string, categoryId?: string, filters?: Record<string, string>, minPrice?: number, maxPrice?: number, search?: string, page?: number, limit?: number, onlyInStock?: boolean): Promise<{
        data: ProductDocument[];
        pagination: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    findAllByTenant(tenantId: string): Promise<ProductDocument[]>;
    getPriceRange(tenantId: string, categoryId?: string): Promise<{
        minPrice: number;
        maxPrice: number;
    }>;
    getAvailableFilters(tenantId: string, categoryId?: string): Promise<Record<string, string[]>>;
    getProductCountsByCategory(tenantId: string): Promise<Record<string, number>>;
    getAvailableFiltersWithCounts(tenantId: string, categoryId?: string): Promise<Record<string, {
        value: string;
        count: number;
    }[]>>;
    getPopularSearches(tenantId: string, limit?: number): Promise<SearchStatisticDocument[]>;
    getPopularProducts(tenantId: string, limit?: number): Promise<ProductDocument[]>;
    updateBulkDiscount(productIds: string[], discountPercent: number): Promise<{
        success: boolean;
        modifiedCount: number;
    }>;
    updateBulkStock(productIds: string[], inStock: boolean): Promise<{
        success: boolean;
        modifiedCount: number;
    }>;
    private normalizeProductPrices;
}
