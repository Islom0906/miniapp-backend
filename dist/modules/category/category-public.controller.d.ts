import { CategoryService } from './category.service';
export declare class CategoryPublicController {
    private readonly categoryService;
    constructor(categoryService: CategoryService);
    findAll(tenantId: string, includeProductCount?: string): Promise<any[]>;
    findOne(id: string): Promise<any>;
}
