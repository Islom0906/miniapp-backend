import { IsString, IsOptional, IsNumber, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateClientProfileDto {
  @ApiProperty({ description: 'Client full name', example: 'John Doe', required: false })
  @IsString()
  @IsOptional()
  fullName?: string;

  @ApiProperty({ description: 'Client contact phone number', example: '+998901234567', required: false })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiProperty({ description: 'Client default delivery address', example: 'Chilanzar, Tashkent', required: false })
  @IsString()
  @IsOptional()
  address?: string;

  @ApiProperty({ description: 'Client default delivery latitude', example: 41.311081, required: false })
  @IsNumber()
  @IsOptional()
  lat?: number;

  @ApiProperty({ description: 'Client default delivery longitude', example: 69.240562, required: false })
  @IsNumber()
  @IsOptional()
  lng?: number;
}
