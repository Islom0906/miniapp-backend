import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class OpenShiftDto {
  @ApiPropertyOptional({ description: 'Tenant ID (automatically scoped)' })
  @IsOptional()
  @IsString()
  tenantId?: string;

  @ApiProperty({ example: '670c10002000300040005001', description: 'Kassa apparati ID si' })
  @IsNotEmpty({ message: 'Kassa apparati (registerId) majburiy' })
  @IsString()
  registerId: string;

  @ApiProperty({ example: 100000, description: "Boshlang'ich kassa qoldig'i (UZS)" })
  @IsNotEmpty({ message: "Boshlang'ich naqd pul majburiy" })
  @IsNumber()
  @Min(0, { message: "Boshlang'ich naqd pul manfiy bo'lishi mumkin emas" })
  openingCash: number;

  @ApiProperty({ example: 'Ertalabki smena ochildi', required: false })
  @IsOptional()
  @IsString()
  notes?: string;
}
