import { IsString, IsNotEmpty, IsOptional, IsUrl } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePartnerDto {
  @ApiProperty({ description: 'Associated Tenant ID', example: '60d0fe4f5311236168a109ca' })
  @IsString()
  @IsNotEmpty()
  tenantId: string;

  @ApiProperty({ description: 'File ID of the partner image', example: '60d0fe4f5311236168a109cb' })
  @IsString()
  @IsNotEmpty()
  image: string;

  @ApiProperty({ description: 'Partner name/title', example: 'My Partner', required: false })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({ description: 'External link of the partner', example: 'https://partner.com', required: false })
  @IsString()
  @IsOptional()
  link?: string;
}

export class UpdatePartnerDto {
  @ApiProperty({ description: 'File ID of the partner image', example: '60d0fe4f5311236168a109cb', required: false })
  @IsString()
  @IsOptional()
  image?: string;

  @ApiProperty({ description: 'Partner name/title', example: 'My Partner', required: false })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({ description: 'External link of the partner', example: 'https://partner.com', required: false })
  @IsString()
  @IsOptional()
  link?: string;
}
