import { ApiProperty } from '@nestjs/swagger';
import {
  IsEnum,
  IsMongoId,
  IsOptional,
  IsString,
  IsBoolean,
  IsNumber,
} from 'class-validator';

export class UpdateBannerDto {
  @ApiProperty({
    description: 'ID of the tenant (automatically scoped)',
    required: false,
  })
  @IsOptional()
  @IsMongoId()
  tenantId?: string;

  @ApiProperty({
    description: 'ID of the uploaded banner image',
    required: false,
    example: '507f1f77bcf86cd799439011',
  })
  @IsOptional()
  @IsMongoId()
  imageId?: string;

  @ApiProperty({
    description: 'Type of link - product or category',
    enum: ['product', 'category'],
    required: false,
    example: 'category',
  })
  @IsOptional()
  @IsEnum(['product', 'category'])
  linkType?: 'product' | 'category';

  @ApiProperty({
    description: 'ID of the linked product or category',
    required: false,
    example: '507f1f77bcf86cd799439012',
  })
  @IsOptional()
  @IsMongoId()
  linkId?: string;

  @ApiProperty({
    description: 'Banner title (optional)',
    required: false,
    example: 'Winter Collection',
  })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiProperty({
    description: 'Banner title in Russian (optional)',
    required: false,
    example: 'Зимняя коллекция',
  })
  @IsOptional()
  @IsString()
  title_ru?: string;

  @ApiProperty({
    description: 'Banner title in English (optional)',
    required: false,
    example: 'Winter Collection',
  })
  @IsOptional()
  @IsString()
  title_en?: string;

  @ApiProperty({
    description: 'Banner description (optional)',
    required: false,
    example: 'Check out our new winter collection',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'Banner description in Russian (optional)',
    required: false,
    example: 'Познакомьтесь с нашей новой зимней коллекцией',
  })
  @IsOptional()
  @IsString()
  description_ru?: string;

  @ApiProperty({
    description: 'Banner description in English (optional)',
    required: false,
    example: 'Check out our new winter collection',
  })
  @IsOptional()
  @IsString()
  description_en?: string;

  @ApiProperty({
    description: 'Whether the banner is active',
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({
    description: 'Display order (lower numbers appear first)',
    required: false,
    example: 2,
  })
  @IsOptional()
  @IsNumber()
  displayOrder?: number;
}
