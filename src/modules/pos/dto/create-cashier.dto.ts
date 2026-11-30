import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CashierPermissionsDto {
  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  canDiscount?: boolean;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  canRefund?: boolean;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  canCloseShift?: boolean;
}

export class CreateCashierDto {
  @ApiPropertyOptional({ description: 'Tenant ID (automatically scoped)' })
  @IsOptional()
  @IsString()
  tenantId?: string;

  @ApiProperty({ example: 'Alisher Kassir' })
  @IsNotEmpty()
  @IsString()
  fullName: string;

  @ApiProperty({ example: 'cashier@store.uz' })
  @IsNotEmpty()
  @IsEmail()
  email: string;

  @ApiPropertyOptional({ example: '+998901234567' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({ example: 'password123' })
  @IsNotEmpty()
  @IsString()
  @MinLength(6)
  password: string;

  @ApiPropertyOptional({ type: CashierPermissionsDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => CashierPermissionsDto)
  cashierPermissions?: CashierPermissionsDto;
}

export class UpdateCashierDto {
  @ApiPropertyOptional({ description: 'Tenant ID (automatically scoped)' })
  @IsOptional()
  @IsString()
  tenantId?: string;

  @ApiPropertyOptional({ example: 'Alisher Kassir' })
  @IsOptional()
  @IsString()
  fullName?: string;

  @ApiPropertyOptional({ example: '+998901234567' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ example: 'newpassword123' })
  @IsOptional()
  @IsString()
  @MinLength(6)
  password?: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ type: CashierPermissionsDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => CashierPermissionsDto)
  cashierPermissions?: CashierPermissionsDto;
}
