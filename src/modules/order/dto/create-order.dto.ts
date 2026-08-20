import { IsString, IsNotEmpty, IsNumber, IsArray, ValidateNested, IsEnum, IsOptional, IsMongoId } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { OrderStatus, DeliveryType } from '../schemas/order.schema';

export class OrderItemDto {
  @ApiProperty({ description: 'Product ID', example: '60d0fe4f5311236168a109cc' })
  @IsString()
  @IsNotEmpty()
  productId: string;

  @ApiProperty({ description: 'Variant ID (agar mavjud bo\'lsa)', example: '60d0fe4f5311236168a109cd', required: false })
  @IsString()
  @IsOptional()
  variantId?: string;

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

  @ApiProperty({ description: 'Delivery address text', example: 'Chilanzar, Tashkent', required: false })
  @IsString()
  @IsOptional()
  address?: string;

  @ApiProperty({ description: 'Latitude of delivery location', example: 41.311081, required: false })
  @IsNumber()
  @IsOptional()
  lat?: number;

  @ApiProperty({ description: 'Longitude of delivery location', example: 69.240562, required: false })
  @IsNumber()
  @IsOptional()
  lng?: number;

  @ApiProperty({ description: 'Delivery Type (DELIVERY or PICKUP)', enum: DeliveryType, default: DeliveryType.DELIVERY, required: false })
  @IsEnum(DeliveryType)
  @IsOptional()
  deliveryType?: DeliveryType;

  @ApiProperty({ description: 'Additional comment/notes for the order', example: 'Podyezd 3, domofon 45', required: false })
  @IsString()
  @IsOptional()
  comment?: string;
}

export class UpdateOrderStatusDto {
  @ApiProperty({ description: 'Status of the order', enum: OrderStatus })
  @IsEnum(OrderStatus)
  @IsNotEmpty()
  status: OrderStatus;

  @ApiProperty({ description: 'Delivery tracking link (e.g. Yandex Go)', required: false })
  @IsString()
  @IsOptional()
  deliveryLink?: string;
}

export class CreateOrderFromBasketDto {
  @ApiProperty({ description: 'Delivery address text', example: 'Chilanzar, Tashkent', required: false })
  @IsString()
  @IsOptional()
  address?: string;

  @ApiProperty({ description: 'Latitude of delivery location', example: 41.311081, required: false })
  @IsNumber()
  @IsOptional()
  lat?: number;

  @ApiProperty({ description: 'Longitude of delivery location', example: 69.240562, required: false })
  @IsNumber()
  @IsOptional()
  lng?: number;

  @ApiProperty({ description: 'Delivery Type (DELIVERY or PICKUP)', enum: DeliveryType, default: DeliveryType.DELIVERY, required: false })
  @IsEnum(DeliveryType)
  @IsOptional()
  deliveryType?: DeliveryType;

  @ApiProperty({ description: 'Additional comment/notes for the order', example: 'Podyezd 3, domofon 45', required: false })
  @IsString()
  @IsOptional()
  comment?: string;
}
