import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateRegisterDto {
  @ApiPropertyOptional({ description: 'Tenant ID (automatically scoped)' })
  @IsOptional()
  @IsString()
  tenantId?: string;

  @ApiProperty({ example: 'Kassa 1 (Asosiy)', description: 'Kassa apparati nomi' })
  @IsNotEmpty({ message: 'Kassa nomi majburiy' })
  @IsString()
  @MaxLength(50)
  name: string;

  @ApiProperty({ example: 'REG-01', description: 'Kassa apparati kodi/identifikatori' })
  @IsNotEmpty({ message: 'Kassa kodi majburiy' })
  @IsString()
  @MaxLength(20)
  code: string;
}

export class UpdateRegisterDto {
  @ApiPropertyOptional({ description: 'Tenant ID (automatically scoped)' })
  @IsOptional()
  @IsString()
  tenantId?: string;

  @ApiProperty({ example: 'Kassa 1 (Yangilangan)', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  name?: string;

  @ApiProperty({ example: true, required: false })
  @IsOptional()
  isActive?: boolean;
}
