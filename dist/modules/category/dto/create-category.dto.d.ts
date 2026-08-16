export declare class CategoryFilterDto {
    key: string;
    values: string[];
}
export declare class CreateCategoryDto {
    tenantId: string;
    name: string;
    filters?: CategoryFilterDto[];
    image?: string;
}
export declare class UpdateCategoryDto {
    name?: string;
    filters?: CategoryFilterDto[];
    image?: string;
}
