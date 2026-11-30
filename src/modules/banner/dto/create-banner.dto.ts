import { ApiProperty } from '@nestjs/swagger';
import {
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsBoolean,
  IsNumber,
} from 'class-validator';

export class CreateBannerDto {
  @ApiProperty({
    description: 'ID of the tenant (automatically scoped)',
    required: false,
  })
  @IsOptional()
  @IsMongoId()
  tenantId?: string;

  @ApiProperty({
    description: 'ID of the uploaded banner image',
    example: '507f1f77bcf86cd799439011',
  })
  @IsNotEmpty()
  @IsMongoId()
  imageId: string;

  @ApiProperty({
    description: 'Type of link - product or category',
    enum: ['product', 'category'],
    example: 'product',
  })
  @IsNotEmpty()
  @IsEnum(['product', 'category'])
  linkType: 'product' | 'category';

  @ApiProperty({
    description: 'ID of the linked product or category',
    example: '507f1f77bcf86cd799439012',
  })
  @IsNotEmpty()
  @IsMongoId()
  linkId: string;

  @ApiProperty({
    description: 'Banner title (optional)',
    required: false,
    example: 'Summer Sale',
  })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiProperty({
    description: 'Banner title in Russian (optional)',
    required: false,
    example: 'Летняя распродажа',
  })
  @IsOptional()
  @IsString()
  title_ru?: string;

  @ApiProperty({
    description: 'Banner title in English (optional)',
    required: false,
    example: 'Summer Sale',
  })
  @IsOptional()
  @IsString()
  title_en?: string;

  @ApiProperty({
    description: 'Banner description (optional)',
    required: false,
    example: 'Get 50% off on selected items',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'Banner description in Russian (optional)',
    required: false,
    example: 'Скидки до 50% на избранные товары',
  })
  @IsOptional()
  @IsString()
  description_ru?: string;

  @ApiProperty({
    description: 'Banner description in English (optional)',
    required: false,
    example: 'Get 50% off on selected items',
  })
  @IsOptional()
  @IsString()
  description_en?: string;

  @ApiProperty({
    description: 'Whether the banner is active',
    required: false,
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({
    description: 'Display order (lower numbers appear first)',
    required: false,
    default: 0,
    example: 1,
  })
  @IsOptional()
  @IsNumber()
  displayOrder?: number;
}
