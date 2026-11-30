import { IsString, IsNotEmpty, IsNumber, IsObject, IsOptional, IsArray, ValidateNested, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class CharacteristicDto {
  @ApiProperty({ description: 'Characteristic key', example: 'Color' })
  @IsString()
  @IsNotEmpty()
  key: string;

  @ApiProperty({ description: 'Characteristic key in Russian', example: 'Цвет', required: false })
  @IsString()
  @IsOptional()
  key_ru?: string;

  @ApiProperty({ description: 'Characteristic key in English', example: 'Color', required: false })
  @IsString()
  @IsOptional()
  key_en?: string;

  @ApiProperty({ description: 'Characteristic value', example: 'Gold' })
  @IsString()
  @IsNotEmpty()
  value: string;

  @ApiProperty({ description: 'Characteristic value in Russian', example: 'Золотой', required: false })
  @IsString()
  @IsOptional()
  value_ru?: string;

  @ApiProperty({ description: 'Characteristic value in English', example: 'Gold', required: false })
  @IsString()
  @IsOptional()
  value_en?: string;

  @ApiProperty({ description: 'Characteristic ID', required: false })
  @IsString()
  @IsOptional()
  _id?: string;
}

export class ProductOptionDto {
  @ApiProperty({ description: 'Option name', example: 'Color' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Option name in Russian', example: 'Цвет', required: false })
  @IsString()
  @IsOptional()
  name_ru?: string;

  @ApiProperty({ description: 'Option name in English', example: 'Color', required: false })
  @IsString()
  @IsOptional()
  name_en?: string;

  @ApiProperty({ description: 'Option values', example: ['Gold', 'Silver'] })
  @IsArray()
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  values: string[];

  @ApiProperty({ description: 'Option values in Russian', example: ['Золотой', 'Серебряный'], required: false })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  values_ru?: string[];

  @ApiProperty({ description: 'Option values in English', example: ['Gold', 'Silver'], required: false })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  values_en?: string[];

  @ApiProperty({ description: 'Option ID', required: false })
  @IsString()
  @IsOptional()
  _id?: string;

  @ApiProperty({ description: 'Option ID string', required: false })
  @IsString()
  @IsOptional()
  id?: string;
}

export class ProductVariantDto {
  @ApiProperty({ description: 'Price of variant', example: 1200, required: false })
  @IsNumber()
  @IsOptional()
  price?: number;

  @ApiProperty({ description: 'Discount price of variant', example: 1000, required: false })
  @IsNumber()
  @IsOptional()
  discount_price?: number;

  @ApiProperty({ description: 'In stock status of variant', example: true, required: false })
  @IsOptional()
  inStock?: boolean;

  @ApiProperty({ description: 'Cost price of variant', example: 800, required: false })
  @IsNumber()
  @IsOptional()
  cost_price?: number;

  @ApiProperty({ description: 'Variant attributes', example: { Color: 'Gold', Storage: '256GB' } })
  @IsObject()
  @IsNotEmpty()
  attributes: Record<string, string>;

  @ApiProperty({ description: 'Barcode of variant', required: false })
  @IsString()
  @IsOptional()
  barcode?: string;

  @ApiProperty({ description: 'SKU of variant', required: false })
  @IsString()
  @IsOptional()
  sku?: string;

  @ApiProperty({ description: 'Stock count of variant', required: false })
  @IsNumber()
  @IsOptional()
  stockCount?: number;

  @ApiProperty({ description: 'Variant ID', required: false })
  @IsString()
  @IsOptional()
  _id?: string;
}

export class CreateProductDto {
  @ApiProperty({ description: 'Tenant ID', example: '60d0fe4f5311236168a109ca' })
  @IsString()
  @IsNotEmpty()
  tenantId: string;

  @ApiProperty({ description: 'Category ID', example: '60d0fe4f5311236168a109cb' })
  @IsString()
  @IsNotEmpty()
  categoryId: string;

  @ApiProperty({ description: 'Product title', example: 'iPhone 15 Pro Max' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ description: 'Product title in Russian', example: 'iPhone 15 Pro Max', required: false })
  @IsString()
  @IsOptional()
  title_ru?: string;

  @ApiProperty({ description: 'Product title in English', example: 'iPhone 15 Pro Max', required: false })
  @IsString()
  @IsOptional()
  title_en?: string;

  @ApiProperty({ description: 'Price of the product', example: 1200 })
  @IsNumber()
  @IsNotEmpty()
  price: number;

  @ApiProperty({ description: 'List of Image IDs', example: ['60d0fe4f5311236168a109cc'], required: false, type: [String] })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  imageIds?: string[];

  @ApiProperty({
    description: 'Dynamic key-value attributes matching the category schema',
    example: { RAM: '8GB', Storage: '256GB', Color: 'Natural Titanium' },
    required: false,
  })
  @IsObject()
  @IsOptional()
  attributes?: Record<string, string>;

  @ApiProperty({ description: 'Detailed product text/description', example: 'The iPhone 15 Pro Max has a titanium design.', required: false })
  @IsString()
  @IsOptional()
  text?: string;

  @ApiProperty({ description: 'Product text in Russian', example: 'Описание на русском', required: false })
  @IsString()
  @IsOptional()
  text_ru?: string;

  @ApiProperty({ description: 'Product text in English', example: 'Description in English', required: false })
  @IsString()
  @IsOptional()
  text_en?: string;

  @ApiProperty({
    description: 'Product characteristics as key-value array',
    type: [CharacteristicDto],
    required: false,
    default: [],
  })
  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => CharacteristicDto)
  characteristics?: CharacteristicDto[];

  @ApiProperty({
    description: 'Product options',
    type: [ProductOptionDto],
    required: false,
    default: [],
  })
  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => ProductOptionDto)
  options?: ProductOptionDto[];

  @ApiProperty({
    description: 'Product variants',
    type: [ProductVariantDto],
    required: false,
    default: [],
  })
  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => ProductVariantDto)
  variants?: ProductVariantDto[];

  @ApiProperty({ description: 'Discount price of the product', example: 1000, required: false })
  @IsNumber()
  @IsOptional()
  discount_price?: number;

  @ApiProperty({ description: 'In stock status of the product', example: true, required: false })
  @IsOptional()
  inStock?: boolean;

  @ApiProperty({ description: 'Whether variants have their own prices', example: false, required: false })
  @IsOptional()
  hasVariantPricing?: boolean;

  @ApiProperty({ description: 'Cost price of the product', example: 800, required: false })
  @IsNumber()
  @IsOptional()
  cost_price?: number;

  @ApiProperty({ description: 'Barcode of the product', required: false })
  @IsString()
  @IsOptional()
  barcode?: string;

  @ApiProperty({ description: 'SKU of the product', required: false })
  @IsString()
  @IsOptional()
  sku?: string;

  @ApiProperty({ description: 'Stock count of the product', required: false })
  @IsNumber()
  @IsOptional()
  stockCount?: number;
}

export class UpdateProductDto {
  @ApiProperty({ description: 'Tenant ID', example: '60d0fe4f5311236168a109ca', required: false })
  @IsString()
  @IsOptional()
  tenantId?: string;

  @ApiProperty({ description: 'Category ID', example: '60d0fe4f5311236168a109cb', required: false })
  @IsString()
  @IsOptional()
  categoryId?: string;

  @ApiProperty({ description: 'Product title', example: 'iPhone 15 Pro Max', required: false })
  @IsString()
  @IsOptional()
  title?: string;

  @ApiProperty({ description: 'Product title in Russian', example: 'iPhone 15 Pro Max', required: false })
  @IsString()
  @IsOptional()
  title_ru?: string;

  @ApiProperty({ description: 'Product title in English', example: 'iPhone 15 Pro Max', required: false })
  @IsString()
  @IsOptional()
  title_en?: string;

  @ApiProperty({ description: 'Price of the product', example: 1200, required: false })
  @IsNumber()
  @IsOptional()
  price?: number;

  @ApiProperty({ description: 'List of Image IDs', example: ['60d0fe4f5311236168a109cc'], required: false, type: [String] })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  imageIds?: string[];

  @ApiProperty({
    description: 'Dynamic key-value attributes matching the category schema',
    example: { RAM: '16GB', Storage: '512GB' },
    required: false,
  })
  @IsObject()
  @IsOptional()
  attributes?: Record<string, string>;

  @ApiProperty({ description: 'Detailed product text/description', example: 'The iPhone 15 Pro Max has a titanium design.', required: false })
  @IsString()
  @IsOptional()
  text?: string;

  @ApiProperty({ description: 'Product text in Russian', example: 'Описание на русском', required: false })
  @IsString()
  @IsOptional()
  text_ru?: string;

  @ApiProperty({ description: 'Product text in English', example: 'Description in English', required: false })
  @IsString()
  @IsOptional()
  text_en?: string;

  @ApiProperty({
    description: 'Product characteristics as key-value array',
    type: [CharacteristicDto],
    required: false,
    default: [],
  })
  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => CharacteristicDto)
  characteristics?: CharacteristicDto[];

  @ApiProperty({
    description: 'Product options',
    type: [ProductOptionDto],
    required: false,
    default: [],
  })
  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => ProductOptionDto)
  options?: ProductOptionDto[];

  @ApiProperty({
    description: 'Product variants',
    type: [ProductVariantDto],
    required: false,
    default: [],
  })
  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => ProductVariantDto)
  variants?: ProductVariantDto[];

  @ApiProperty({ description: 'Discount price of the product', example: 1000, required: false })
  @IsNumber()
  @IsOptional()
  discount_price?: number;

  @ApiProperty({ description: 'In stock status of the product', example: true, required: false })
  @IsOptional()
  inStock?: boolean;

  @ApiProperty({ description: 'Whether variants have their own prices', example: false, required: false })
  @IsOptional()
  hasVariantPricing?: boolean;

  @ApiProperty({ description: 'Cost price of the product', example: 800, required: false })
  @IsNumber()
  @IsOptional()
  cost_price?: number;

  @ApiProperty({ description: 'Barcode of the product', required: false })
  @IsString()
  @IsOptional()
  barcode?: string;

  @ApiProperty({ description: 'SKU of the product', required: false })
  @IsString()
  @IsOptional()
  sku?: string;

  @ApiProperty({ description: 'Stock count of the product', required: false })
  @IsNumber()
  @IsOptional()
  stockCount?: number;
}

export class BulkDiscountDto {
  @ApiProperty({ description: 'List of Product IDs to apply discount to', example: ['60d0fe4f5311236168a109ca'] })
  @IsArray()
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  productIds: string[];

  @ApiProperty({ description: 'Discount percentage to apply (0-100)', example: 5 })
  @IsNumber()
  @Min(0)
  @Max(100)
  discountPercent: number;
}

export class BulkStockDto {
  @ApiProperty({ description: 'List of Product IDs to update stock status for', example: ['60d0fe4f5311236168a109ca'] })
  @IsArray()
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  productIds: string[];

  @ApiProperty({ description: 'In stock status', example: true })
  @IsNotEmpty()
  inStock: boolean;
}
