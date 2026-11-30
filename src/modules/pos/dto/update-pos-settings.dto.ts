import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsBoolean, IsIn, IsNumber, IsOptional, IsString } from 'class-validator';

export class UpdatePosSettingsDto {
  @ApiPropertyOptional({ description: 'Tenant ID (automatically scoped)' })
  @IsOptional()
  @IsString()
  tenantId?: string;

  @ApiPropertyOptional({ example: "Do'konimizga xush kelibsiz!" })
  @IsOptional()
  @IsString()
  receiptHeader?: string;

  @ApiPropertyOptional({ example: "Xaridingiz uchun rahmat! Qaytarish 14 kun ichida." })
  @IsOptional()
  @IsString()
  receiptFooter?: string;

  @ApiPropertyOptional({ example: 58, enum: [58, 80] })
  @IsOptional()
  @IsNumber()
  @IsIn([58, 80])
  receiptPaperWidth?: 58 | 80;

  @ApiPropertyOptional({ example: ['CASH', 'CARD', 'QR', 'SPLIT'] })
  @IsOptional()
  @IsArray()
  allowedPaymentMethods?: Array<'CASH' | 'CARD' | 'QR' | 'SPLIT'>;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  enableBarcodeScanner?: boolean;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  enableAutoPrintReceipt?: boolean;
}
