import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CloseShiftDto {
  @ApiPropertyOptional({ description: 'Tenant ID (automatically scoped)' })
  @IsOptional()
  @IsString()
  tenantId?: string;

  @ApiProperty({ example: '670c1a2b3c4d5e6f7a8b9c01', description: 'Yopilayotgan smena ID si' })
  @IsNotEmpty({ message: 'Smena ID si (shiftId) majburiy' })
  @IsString()
  shiftId: string;

  @ApiProperty({ example: 350000, description: "Kassa g'aladonidagi amaldagi naqd pul (UZS)" })
  @IsNotEmpty({ message: 'Amaldagi naqd pul majburiy' })
  @IsNumber()
  @Min(0, { message: "Naqd pul summasi manfiy bo'lishi mumkin emas" })
  actualCash: number;

  @ApiProperty({ example: 'Smena topshirildi', required: false })
  @IsOptional()
  @IsString()
  notes?: string;
}
