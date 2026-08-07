import { IsString, IsNotEmpty, IsMongoId } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginClientDto {
  @ApiProperty({ description: 'Tenant ID of the store', example: '60d5ecb86217a123456789ab' })
  @IsMongoId()
  @IsNotEmpty()
  tenantId: string;

  @ApiProperty({ description: 'Client contact phone number', example: '+998901234567' })
  @IsString()
  @IsNotEmpty()
  phone: string;

  @ApiProperty({ description: 'Client password', example: 'clientpassword123' })
  @IsString()
  @IsNotEmpty()
  password: string;
}
