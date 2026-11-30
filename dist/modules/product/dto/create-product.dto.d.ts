export declare class CharacteristicDto {
    key: string;
    key_ru?: string;
    key_en?: string;
    value: string;
    value_ru?: string;
    value_en?: string;
    _id?: string;
}
export declare class ProductOptionDto {
    name: string;
    name_ru?: string;
    name_en?: string;
    values: string[];
    values_ru?: string[];
    values_en?: string[];
    _id?: string;
    id?: string;
}
export declare class ProductVariantDto {
    price?: number;
    discount_price?: number;
    inStock?: boolean;
    cost_price?: number;
    attributes: Record<string, string>;
    barcode?: string;
    sku?: string;
    stockCount?: number;
    _id?: string;
}
export declare class CreateProductDto {
    tenantId: string;
    categoryId: string;
    title: string;
    title_ru?: string;
    title_en?: string;
    price: number;
    imageIds?: string[];
    attributes?: Record<string, string>;
    text?: string;
    text_ru?: string;
    text_en?: string;
    characteristics?: CharacteristicDto[];
    options?: ProductOptionDto[];
    variants?: ProductVariantDto[];
    discount_price?: number;
    inStock?: boolean;
    hasVariantPricing?: boolean;
    cost_price?: number;
    barcode?: string;
    sku?: string;
    stockCount?: number;
}
export declare class UpdateProductDto {
    tenantId?: string;
    categoryId?: string;
    title?: string;
    title_ru?: string;
    title_en?: string;
    price?: number;
    imageIds?: string[];
    attributes?: Record<string, string>;
    text?: string;
    text_ru?: string;
    text_en?: string;
    characteristics?: CharacteristicDto[];
    options?: ProductOptionDto[];
    variants?: ProductVariantDto[];
    discount_price?: number;
    inStock?: boolean;
    hasVariantPricing?: boolean;
    cost_price?: number;
    barcode?: string;
    sku?: string;
    stockCount?: number;
}
export declare class BulkDiscountDto {
    productIds: string[];
    discountPercent: number;
}
export declare class BulkStockDto {
    productIds: string[];
    inStock: boolean;
}
