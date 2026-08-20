import { OrderStatus, DeliveryType } from '../schemas/order.schema';
export declare class OrderItemDto {
    productId: string;
    variantId?: string;
    quantity: number;
}
export declare class CreateOrderDto {
    tenantId: string;
    clientId: string;
    items: OrderItemDto[];
    address?: string;
    lat?: number;
    lng?: number;
    deliveryType?: DeliveryType;
    comment?: string;
}
export declare class UpdateOrderStatusDto {
    status: OrderStatus;
    deliveryLink?: string;
}
export declare class CreateOrderFromBasketDto {
    address?: string;
    lat?: number;
    lng?: number;
    deliveryType?: DeliveryType;
    comment?: string;
}
