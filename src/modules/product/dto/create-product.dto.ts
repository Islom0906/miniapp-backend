import { IsString, IsNotEmpty, IsNumber, IsObject, IsOptional, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class CharacteristicDto {
  @ApiProperty({ description: 'Characteristic key', example: 'Color' })
  @IsString()
  @IsNotEmpty()
  key: string;

  @ApiProperty({ description: 'Characteristic value', example: 'Gold' })
  @IsString()
  @IsNotEmpty()
  value: string;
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
}

export class UpdateProductDto {
  @ApiProperty({ description: 'Category ID', example: '60d0fe4f5311236168a109cb', required: false })
  @IsString()
  @IsOptional()
  categoryId?: string;

  @ApiProperty({ description: 'Product title', example: 'iPhone 15 Pro Max', required: false })
  @IsString()
  @IsOptional()
  title?: string;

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
}
