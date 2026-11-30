import { Model } from 'mongoose';
import { ProductDocument } from './schemas/product.schema';
import { CreateProductDto, UpdateProductDto } from './dto/create-product.dto';
import { SearchStatisticDocument } from './schemas/search-statistic.schema';
import { TenantDocument } from '../tenant/schemas/tenant.schema';
import { ClientDocument } from '../client/schemas/client.schema';
import { CategoryDocument } from '../category/schemas/category.schema';
import { ClientSubscriptionService } from '../client/client-subscription.service';
import { FileService } from '../../file/file.service';
export declare class ProductService {
    private readonly productModel;
    private readonly searchStatisticModel;
    private readonly tenantModel;
    private readonly clientModel;
    private readonly categoryModel;
    private readonly clientSubscriptionService;
    private readonly fileService;
    private readonly logger;
    constructor(productModel: Model<ProductDocument>, searchStatisticModel: Model<SearchStatisticDocument>, tenantModel: Model<TenantDocument>, clientModel: Model<ClientDocument>, categoryModel: Model<CategoryDocument>, clientSubscriptionService: ClientSubscriptionService, fileService: FileService);
    private notifySubscribers;
    create(createProductDto: CreateProductDto): Promise<ProductDocument>;
    update(id: string, updateProductDto: UpdateProductDto): Promise<ProductDocument>;
    findOne(id: string, lang?: string): Promise<any>;
    remove(id: string): Promise<void>;
    search(tenantId: string, categoryId?: string, filters?: Record<string, string>, minPrice?: number, maxPrice?: number, search?: string, page?: number, limit?: number, onlyInStock?: boolean, lang?: string): Promise<{
        data: any[];
        pagination: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    findAllByTenant(tenantId: string): Promise<any[]>;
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
    generateProductExcelTemplate(tenantId?: string): Promise<Buffer>;
    importProductsFromExcel(fileBuffer: Buffer, defaultTenantId?: string): Promise<{
        success: boolean;
        message: string;
        totalProcessed: number;
        createdCount: number;
        updatedCount: number;
        uploadedImagesCount: number;
        errors: string[];
    }>;
    scanPosBarcode(tenantId: string, barcode: string): Promise<{
        id: string;
        name: string;
        barcode: any;
        sku: any;
        price: any;
        stockCount: any;
        variantId: any;
        variantAttributes: Record<string, string>;
        image: any;
    } | {
        id: string;
        name: string;
        barcode: string;
        sku: string;
        price: number;
        stockCount: number;
        image: any;
        variantId?: undefined;
        variantAttributes?: undefined;
    }>;
    searchPosProducts(tenantId: string, query: string, limit?: number): Promise<any[]>;
    reduceStockAtomic(tenantId: string, productId: string, quantity: number, variantId?: string): Promise<boolean>;
    increaseStockAtomic(tenantId: string, productId: string, quantity: number, variantId?: string): Promise<boolean>;
}
