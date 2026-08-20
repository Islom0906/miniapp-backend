import { Model } from 'mongoose';
import { CategoryDocument } from './schemas/category.schema';
import { CreateCategoryDto, UpdateCategoryDto } from './dto/create-category.dto';
import { ProductService } from '../product/product.service';
export declare class CategoryService {
    private readonly categoryModel;
    private readonly productService;
    constructor(categoryModel: Model<CategoryDocument>, productService: ProductService);
    create(createCategoryDto: CreateCategoryDto): Promise<CategoryDocument>;
    findAllByTenant(tenantId: string, includeProductCount?: boolean): Promise<any[]>;
    findOne(id: string): Promise<CategoryDocument>;
    update(id: string, updateCategoryDto: UpdateCategoryDto): Promise<CategoryDocument>;
    remove(id: string): Promise<void>;
}
