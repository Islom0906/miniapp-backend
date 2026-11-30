import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsIn,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class PosRefundItemDto {
  @ApiProperty({ example: '65f1a2b3c4d5e6f7a8b9c0d1' })
  @IsNotEmpty()
  @IsMongoId()
  productId: string;

  @ApiPropertyOptional({ example: '65f1a2b3c4d5e6f7a8b9c0d2' })
  @IsOptional()
  @IsMongoId()
  variantId?: string;

  @ApiProperty({ example: 1 })
  @IsNotEmpty()
  @IsNumber()
  @IsPositive()
  quantity: number;

  @ApiProperty({ example: 50000 })
  @IsNotEmpty()
  @IsNumber()
  @IsPositive()
  price: number;

  @ApiPropertyOptional({ example: 50000 })
  @IsOptional()
  @IsNumber()
  refundAmount?: number;
}

export class CreatePosRefundDto {
  @ApiPropertyOptional({ description: 'Tenant ID (automatically scoped)' })
  @IsOptional()
  @IsString()
  tenantId?: string;

  @ApiProperty({ example: '65f1a2b3c4d5e6f7a8b9c0d3' })
  @IsNotEmpty()
  @IsMongoId()
  orderId: string;

  @ApiProperty({ example: '65f1a2b3c4d5e6f7a8b9c0d4' })
  @IsNotEmpty()
  @IsMongoId()
  registerId: string;

  @ApiProperty({ type: [PosRefundItemDto] })
  @IsNotEmpty()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PosRefundItemDto)
  items: PosRefundItemDto[];

  @ApiProperty({ example: 'CASH', enum: ['CASH', 'CARD', 'QR'] })
  @IsNotEmpty()
  @IsIn(['CASH', 'CARD', 'QR'])
  refundPaymentMethod: 'CASH' | 'CARD' | 'QR';

  @ApiPropertyOptional({ example: "Mijoz o'lchami to'g'ri kelmadi" })
  @IsOptional()
  @IsString()
  reason?: string;
}
