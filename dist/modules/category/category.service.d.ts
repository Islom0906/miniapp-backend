import { Model } from 'mongoose';
import { CategoryDocument } from './schemas/category.schema';
import { CreateCategoryDto, UpdateCategoryDto } from './dto/create-category.dto';
import { ProductService } from '../product/product.service';
import { TenantDocument } from '../tenant/schemas/tenant.schema';
export declare class CategoryService {
    private readonly categoryModel;
    private readonly tenantModel;
    private readonly productService;
    constructor(categoryModel: Model<CategoryDocument>, tenantModel: Model<TenantDocument>, productService: ProductService);
    create(createCategoryDto: CreateCategoryDto): Promise<CategoryDocument>;
    findAllByTenant(tenantId: string, includeProductCount?: boolean, lang?: string): Promise<any[]>;
    findOne(id: string, lang?: string): Promise<any>;
    update(id: string, updateCategoryDto: UpdateCategoryDto): Promise<CategoryDocument>;
    remove(id: string): Promise<void>;
    generateExcelTemplate(tenantId?: string): Promise<Buffer>;
    importFromExcel(fileBuffer: Buffer, defaultTenantId?: string): Promise<{
        success: boolean;
        message: string;
        totalProcessed: number;
        createdCount: number;
        updatedCount: number;
        errors: string[];
    }>;
}
