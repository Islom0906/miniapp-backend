import { OrderStatus } from '../schemas/order.schema';
export declare class OrderItemDto {
    productId: string;
    quantity: number;
}
export declare class CreateOrderDto {
    tenantId: string;
    clientId: string;
    items: OrderItemDto[];
    address?: string;
    latitude?: number;
    longitude?: number;
}
export declare class UpdateOrderStatusDto {
    status: OrderStatus;
    deliveryLink?: string;
}
