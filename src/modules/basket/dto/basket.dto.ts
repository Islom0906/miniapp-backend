import { IsNotEmpty, IsNumber, IsMongoId, Min, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AddToBasketDto {
  @ApiProperty({ description: 'Mahsulot IDsi', example: '60d0fe4f5311236168a109cc' })
  @IsMongoId()
  @IsNotEmpty()
  productId: string;

  @ApiProperty({ description: 'Variant IDsi (agar tanlangan bo\'lsa)', example: '60d0fe4f5311236168a109cd', required: false })
  @IsMongoId()
  @IsOptional()
  variantId?: string;

  @ApiProperty({ description: 'Miqdori', example: 1, required: false })
  @IsNumber()
  @Min(1)
  @IsOptional()
  quantity?: number;
}

export class UpdateBasketItemDto {
  @ApiProperty({ description: 'Mahsulot IDsi', example: '60d0fe4f5311236168a109cc' })
  @IsMongoId()
  @IsNotEmpty()
  productId: string;

  @ApiProperty({ description: 'Variant IDsi (agar mavjud bo\'lsa)', example: '60d0fe4f5311236168a109cd', required: false })
  @IsMongoId()
  @IsOptional()
  variantId?: string;

  @ApiProperty({ description: 'Yangi miqdori (0 bo\'lsa savatdan o\'chadi)', example: 5 })
  @IsNumber()
  @Min(0)
  @IsNotEmpty()
  quantity: number;
}
