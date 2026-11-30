import { IsString, IsNotEmpty, IsArray, IsOptional, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class CategoryFilterDto {
  @ApiProperty({ description: 'Filter key name', example: 'RAM' })
  @IsString()
  @IsNotEmpty()
  key: string;

  @ApiProperty({ description: 'Filter key name in Russian', example: 'ОЗУ', required: false })
  @IsString()
  @IsOptional()
  key_ru?: string;

  @ApiProperty({ description: 'Filter key name in English', example: 'RAM', required: false })
  @IsString()
  @IsOptional()
  key_en?: string;

  @ApiProperty({ description: 'List of allowed values for the filter', example: ['8GB', '16GB'] })
  @IsArray()
  @IsString({ each: true })
  values: string[];

  @ApiProperty({ description: 'List of allowed values in Russian', example: ['8ГБ', '16ГБ'], required: false })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  values_ru?: string[];

  @ApiProperty({ description: 'List of allowed values in English', example: ['8GB', '16GB'], required: false })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  values_en?: string[];

  @ApiProperty({ description: 'Filter ID', required: false })
  @IsString()
  @IsOptional()
  _id?: string;
}

export class CreateCategoryDto {
  @ApiProperty({ description: 'Associated Tenant ID', example: '60d0fe4f5311236168a109ca' })
  @IsString()
  @IsNotEmpty()
  tenantId: string;

  @ApiProperty({ description: 'Category name', example: 'Noutbuklar' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Category name in Russian', example: 'Ноутбуки', required: false })
  @IsString()
  @IsOptional()
  name_ru?: string;

  @ApiProperty({ description: 'Category name in English', example: 'Laptops', required: false })
  @IsString()
  @IsOptional()
  name_en?: string;

  @ApiProperty({ description: 'List of dynamic filters', type: [CategoryFilterDto], required: false })
  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => CategoryFilterDto)
  filters?: CategoryFilterDto[];

  @ApiProperty({ description: 'File ID of the category image', required: false })
  @IsString()
  @IsOptional()
  image?: string;
}

export class UpdateCategoryDto {
  @ApiProperty({ description: 'Associated Tenant ID', example: '60d0fe4f5311236168a109ca', required: false })
  @IsString()
  @IsOptional()
  tenantId?: string;

  @ApiProperty({ description: 'Category name', example: 'Noutbuklar', required: false })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({ description: 'Category name in Russian', example: 'Ноутбуки', required: false })
  @IsString()
  @IsOptional()
  name_ru?: string;

  @ApiProperty({ description: 'Category name in English', example: 'Laptops', required: false })
  @IsString()
  @IsOptional()
  name_en?: string;

  @ApiProperty({ description: 'List of dynamic filters', type: [CategoryFilterDto], required: false })
  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => CategoryFilterDto)
  filters?: CategoryFilterDto[];

  @ApiProperty({ description: 'File ID of the category image', required: false })
  @IsString()
  @IsOptional()
  image?: string;
}
