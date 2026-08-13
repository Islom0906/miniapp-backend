import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean } from 'class-validator';

export class UpdateSearchStatisticDto {
  @ApiProperty({ description: 'Active status of the search query', example: true })
  @IsBoolean()
  isActive: boolean;
}
