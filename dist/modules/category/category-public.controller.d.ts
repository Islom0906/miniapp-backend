import { CategoryService } from './category.service';
export declare class CategoryPublicController {
    private readonly categoryService;
    constructor(categoryService: CategoryService);
    findAll(tenantId: string, includeProductCount?: string): Promise<any[]>;
    findOne(id: string): Promise<import("mongoose").Document<unknown, {}, import("./schemas/category.schema").Category, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/category.schema").Category & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
}
