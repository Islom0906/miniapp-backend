import { IsBoolean, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ToggleApprovalDto {
  @ApiProperty({ description: 'Tasdiqlanganlik holati', example: true })
  @IsBoolean()
  @IsNotEmpty()
  isApproved: boolean;
}
