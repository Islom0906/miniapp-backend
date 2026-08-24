import { IsArray, IsOptional, IsNumber, IsBoolean, IsMongoId, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateSubscriptionDto {
  @ApiProperty({ description: 'Array of Category IDs the client is interested in', type: [String], required: false })
  @IsArray()
  @IsMongoId({ each: true })
  @IsOptional()
  categories?: string[];

  @ApiProperty({ description: 'Minimum price filter', type: Number, required: false })
  @IsNumber()
  @IsOptional()
  minPrice?: number;

  @ApiProperty({ description: 'Maximum price filter', type: Number, required: false })
  @IsNumber()
  @IsOptional()
  maxPrice?: number;

  @ApiProperty({ description: 'Map of dynamic attribute keys and allowed values', type: Object, required: false, example: { brand: ['Apple', 'Samsung'] } })
  @IsObject()
  @IsOptional()
  attributes?: Record<string, string[]>;

  @ApiProperty({ description: 'Whether the subscription alerts are active', type: Boolean, required: false })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
