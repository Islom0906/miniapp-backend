import { Model } from 'mongoose';
import { OrderDocument, OrderStatus, OrderItemStatus } from './schemas/order.schema';
import { CreateOrderDto, UpdateOrderStatusDto, CreateOrderFromBasketDto } from './dto/create-order.dto';
import { ProductDocument } from '../product/schemas/product.schema';
import { TenantDocument } from '../tenant/schemas/tenant.schema';
import { ClientDocument } from '../client/schemas/client.schema';
import { CounterDocument } from './schemas/counter.schema';
import { TelegramService } from '../telegram/telegram.service';
import { TenantService } from '../tenant/tenant.service';
import { BasketService } from '../basket/basket.service';
export declare const OrderStatusLabelsUz: Record<OrderStatus, {
    text: string;
    emoji: string;
}>;
export declare class OrderService {
    private readonly orderModel;
    private readonly productModel;
    private readonly tenantModel;
    private readonly clientModel;
    private readonly counterModel;
    private readonly telegramService;
    private readonly tenantService;
    private readonly basketService;
    private readonly logger;
    constructor(orderModel: Model<OrderDocument>, productModel: Model<ProductDocument>, tenantModel: Model<TenantDocument>, clientModel: Model<ClientDocument>, counterModel: Model<CounterDocument>, telegramService: TelegramService, tenantService: TenantService, basketService: BasketService);
    create(createOrderDto: CreateOrderDto): Promise<OrderDocument>;
    updateStatus(id: string, updateOrderStatusDto: UpdateOrderStatusDto): Promise<OrderDocument>;
    findOne(id: string): Promise<OrderDocument>;
    findAllByTenant(tenantId: string, status?: string): Promise<OrderDocument[]>;
    findAllByClient(clientId: string, filters: {
        tenantId?: string;
        status?: string;
    }): Promise<OrderDocument[]>;
    cancelOrder(orderId: string, clientId: string): Promise<OrderDocument>;
    updateOrderItemStatus(orderId: string, productId: string, status: OrderItemStatus): Promise<OrderDocument>;
    cancelOrderItem(orderId: string, productId: string, clientId: string): Promise<OrderDocument>;
    createFromBasket(clientId: string, tenantId: string, dto: CreateOrderFromBasketDto): Promise<OrderDocument>;
}
