import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';

export class PosSaleItemDto {
  @ApiProperty({ example: '66f1234567890abcdef12345' })
  @IsNotEmpty({ message: 'Mahsulot (productId) majburiy' })
  @IsString()
  productId: string;

  @ApiProperty({ example: '66f1234567890abcdef12399', required: false })
  @IsOptional()
  @IsString()
  variantId?: string;

  @ApiProperty({ example: 1 })
  @IsNotEmpty({ message: 'Miqdor majburiy' })
  @IsNumber()
  @Min(1, { message: "Mahsulot miqdori kamida 1 bo'lishi kerak" })
  quantity: number;

  @ApiProperty({ example: 180000 })
  @IsNotEmpty({ message: 'Narx majburiy' })
  @IsNumber()
  @Min(0)
  price: number;

  @ApiProperty({ enum: ['percentage', 'amount'], required: false })
  @IsOptional()
  @IsIn(['percentage', 'amount'])
  discountType?: 'percentage' | 'amount';

  @ApiProperty({ example: 10, required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  discountValue?: number;

  @ApiProperty({ example: 18000, required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  discountAmount?: number;
}

export class PosPaymentBreakdownDto {
  @ApiProperty({ example: 100000, default: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  cash: number = 0;

  @ApiProperty({ example: 60000, default: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  card: number = 0;

  @ApiProperty({ example: 0, default: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  qr: number = 0;

  @ApiProperty({ example: 0, default: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  change: number = 0;
}

export class CreatePosSaleDto {
  @ApiPropertyOptional({ description: 'Tenant ID (automatically scoped)' })
  @IsOptional()
  @IsString()
  tenantId?: string;

  @ApiProperty({ example: '670c10002000300040005001' })
  @IsNotEmpty({ message: 'Kassa apparati (registerId) majburiy' })
  @IsString()
  registerId: string;

  @ApiProperty({ type: [PosSaleItemDto] })
  @IsArray()
  @ArrayMinSize(1, { message: "Savatda kamida bitta mahsulot bo'lishi shart" })
  @ValidateNested({ each: true })
  @Type(() => PosSaleItemDto)
  items: PosSaleItemDto[];

  @ApiProperty({ enum: ['percentage', 'amount'], required: false })
  @IsOptional()
  @IsIn(['percentage', 'amount'])
  cartDiscountType?: 'percentage' | 'amount';

  @ApiProperty({ example: 5000, required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  cartDiscountValue?: number;

  @ApiProperty({ enum: ['CASH', 'CARD', 'QR', 'SPLIT'], default: 'CASH' })
  @IsNotEmpty({ message: "To'lov turi majburiy" })
  @IsIn(['CASH', 'CARD', 'QR', 'SPLIT'])
  paymentMethod: 'CASH' | 'CARD' | 'QR' | 'SPLIT';

  @ApiProperty({ type: PosPaymentBreakdownDto })
  @IsNotEmpty({ message: "To'lov taqsimoti majburiy" })
  @ValidateNested()
  @Type(() => PosPaymentBreakdownDto)
  paymentBreakdown: PosPaymentBreakdownDto;

  @ApiProperty({ example: '+998901234567', required: false })
  @IsOptional()
  @IsString()
  customerPhone?: string;

  @ApiProperty({ example: 'Mijoz chegirma so\'radi', required: false })
  @IsOptional()
  @IsString()
  notes?: string;
}
