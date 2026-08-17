import { OrderStatus, DeliveryType } from '../schemas/order.schema';
export declare class OrderItemDto {
    productId: string;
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
