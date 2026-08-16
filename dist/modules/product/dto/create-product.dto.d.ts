export declare class CharacteristicDto {
    key: string;
    value: string;
}
export declare class ProductOptionDto {
    name: string;
    values: string[];
}
export declare class ProductVariantDto {
    price: number;
    discount_price?: number;
    inStock?: boolean;
    attributes: Record<string, string>;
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
    options?: ProductOptionDto[];
    variants?: ProductVariantDto[];
    discount_price?: number;
    inStock?: boolean;
}
export declare class UpdateProductDto {
    categoryId?: string;
    title?: string;
    price?: number;
    imageIds?: string[];
    attributes?: Record<string, string>;
    text?: string;
    characteristics?: CharacteristicDto[];
    options?: ProductOptionDto[];
    variants?: ProductVariantDto[];
    discount_price?: number;
    inStock?: boolean;
}
export declare class BulkDiscountDto {
    productIds: string[];
    discountPercent: number;
}
export declare class BulkStockDto {
    productIds: string[];
    inStock: boolean;
}
