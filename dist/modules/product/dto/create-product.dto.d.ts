export declare class CharacteristicDto {
    key: string;
    value: string;
}
export declare class CreateProductDto {
    tenantId: string;
    categoryId: string;
    title: string;
    price: number;
    imageIds?: string[];
    attributes?: Record<string, string>;
    text?: string;
    characteristics?: CharacteristicDto[];
    discount_price?: number;
}
export declare class UpdateProductDto {
    categoryId?: string;
    title?: string;
    price?: number;
    imageIds?: string[];
    attributes?: Record<string, string>;
    text?: string;
    characteristics?: CharacteristicDto[];
    discount_price?: number;
}
export declare class BulkDiscountDto {
    productIds: string[];
    discountPercent: number;
}
