import { IsString, IsNotEmpty, IsNumber, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateCommentDto {
  @ApiProperty({ description: 'Mahsulot ID', example: '60d0fe4f5311236168a109ca' })
  @IsString()
  @IsNotEmpty()
  productId: string;

  @ApiProperty({ description: 'Sharh matni', example: 'Ajoyib mahsulot, tavsiya qilaman!' })
  @IsString()
  @IsNotEmpty()
  text: string;

  @ApiProperty({ description: 'Baho (1 dan 5 gacha)', example: 5 })
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(5)
  rating: number;
}
