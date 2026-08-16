import { IsString, IsOptional, Length } from 'class-validator';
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
}
