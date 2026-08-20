import { IsString, IsNotEmpty, IsMongoId, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ForgotPasswordDto {
  @ApiProperty({ description: 'Tenant ID of the store', example: '60d5ecb86217a123456789ab' })
  @IsMongoId()
  @IsNotEmpty()
  tenantId: string;

  @ApiProperty({ description: 'Client contact phone number', example: '+998901234567' })
  @IsString()
  @IsNotEmpty()
  phone: string;
}

export class ResetPasswordDto {
  @ApiProperty({ description: 'Tenant ID of the store', example: '60d5ecb86217a123456789ab' })
  @IsMongoId()
  @IsNotEmpty()
  tenantId: string;

  @ApiProperty({ description: 'Client contact phone number', example: '+998901234567' })
  @IsString()
  @IsNotEmpty()
  phone: string;

  @ApiProperty({ description: '6-digit OTP verification code sent via Telegram bot', example: '123456' })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiProperty({ description: 'New password for the client', example: 'newclientpassword123' })
  @IsString()
  @IsNotEmpty()
  @Length(6, 20, { message: 'Password must be between 6 and 20 characters' })
  newPassword: string;
}
