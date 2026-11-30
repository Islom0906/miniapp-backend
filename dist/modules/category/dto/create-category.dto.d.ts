export declare class CategoryFilterDto {
    key: string;
    key_ru?: string;
    key_en?: string;
    values: string[];
    values_ru?: string[];
    values_en?: string[];
    _id?: string;
}
export declare class CreateCategoryDto {
    tenantId: string;
    name: string;
    name_ru?: string;
    name_en?: string;
    filters?: CategoryFilterDto[];
    image?: string;
}
export declare class UpdateCategoryDto {
    tenantId?: string;
    name?: string;
    name_ru?: string;
    name_en?: string;
    filters?: CategoryFilterDto[];
    image?: string;
}
