import { IsString, IsNotEmpty, IsNumber, IsArray, ValidateNested, IsEnum, IsOptional, IsMongoId } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { OrderStatus } from '../schemas/order.schema';

export class OrderItemDto {
  @ApiProperty({ description: 'Product ID', example: '60d0fe4f5311236168a109cc' })
  @IsString()
  @IsNotEmpty()
  productId: string;

  @ApiProperty({ description: 'Quantity purchased', example: 2 })
  @IsNumber()
  @IsNotEmpty()
  quantity: number;
}

export class CreateOrderDto {
  @ApiProperty({ description: 'Tenant ID associated with the shop', example: '60d0fe4f5311236168a109ca' })
  @IsString()
  @IsNotEmpty()
  tenantId: string;

  @ApiProperty({ description: 'Client ID of the buyer', example: '60d5ecb86217a123456789ab' })
  @IsMongoId()
  @IsNotEmpty()
  clientId: string;

  @ApiProperty({ type: [OrderItemDto], description: 'List of products purchased' })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items: OrderItemDto[];
}

export class UpdateOrderStatusDto {
  @ApiProperty({ description: 'Status of the order', enum: OrderStatus })
  @IsEnum(OrderStatus)
  @IsNotEmpty()
  status: OrderStatus;
}
