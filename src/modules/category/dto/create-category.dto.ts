import { IsString, IsNotEmpty, IsArray, IsOptional, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class CategoryFilterDto {
  @ApiProperty({ description: 'Filter key name', example: 'RAM' })
  @IsString()
  @IsNotEmpty()
  key: string;

  @ApiProperty({ description: 'List of allowed values for the filter', example: ['8GB', '16GB'] })
  @IsArray()
  @IsString({ each: true })
  values: string[];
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
  @ApiProperty({ description: 'Category name', example: 'Noutbuklar', required: false })
  @IsString()
  @IsOptional()
  name?: string;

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
