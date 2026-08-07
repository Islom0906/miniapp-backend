import { IsString, IsNotEmpty, IsOptional, IsMongoId, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterClientDto {
  @ApiProperty({ description: 'Tenant ID of the store', example: '60d5ecb86217a123456789ab' })
  @IsMongoId()
  @IsNotEmpty()
  tenantId: string;

  @ApiProperty({ description: 'Raw Telegram WebApp initData string to verify and extract telegramId', required: false })
  @IsString()
  @IsOptional()
  initData?: string;

  @ApiProperty({ description: 'Client contact phone number', example: '+998901234567' })
  @IsString()
  @IsNotEmpty()
  phone: string;

  @ApiProperty({ description: 'Client password', example: 'clientpassword123' })
  @IsString()
  @IsNotEmpty()
  @Length(6, 20, { message: 'Password must be between 6 and 20 characters' })
  password: string;

  @ApiProperty({ description: 'Client full name', example: 'John Doe' })
  @IsString()
  @IsNotEmpty()
  fullName: string;
}
