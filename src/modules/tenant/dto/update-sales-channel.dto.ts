import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsNotEmpty, IsString } from 'class-validator';

export class UpdateSalesChannelDto {
  @ApiProperty({
    enum: ['pos_only', 'online_only', 'hybrid'],
    description: "Do'kon savdo kanali rejimi",
    example: 'pos_only',
  })
  @IsNotEmpty({ message: 'Savdo kanali majburiy' })
  @IsString()
  @IsIn(['pos_only', 'online_only', 'hybrid'], {
    message: "Savdo kanali faqat 'pos_only', 'online_only' yoki 'hybrid' bo'lishi mumkin",
  })
  salesChannelMode: 'pos_only' | 'online_only' | 'hybrid';
}
