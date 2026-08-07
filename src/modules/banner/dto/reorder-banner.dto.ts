import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber } from 'class-validator';

export class ReorderBannerDto {
  @ApiProperty({
    description: 'New display order for the banner (lower numbers appear first)',
    example: 0,
    required: true,
  })
  @IsNotEmpty()
  @IsNumber()
  displayOrder: number;
}
