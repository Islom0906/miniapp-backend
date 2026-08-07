import { Model } from 'mongoose';
import { OrderDocument } from './schemas/order.schema';
import { CreateOrderDto, UpdateOrderStatusDto } from './dto/create-order.dto';
import { ProductDocument } from '../product/schemas/product.schema';
import { TenantDocument } from '../tenant/schemas/tenant.schema';
import { ClientDocument } from '../client/schemas/client.schema';
import { CounterDocument } from './schemas/counter.schema';
import { TelegramService } from '../telegram/telegram.service';
export declare class OrderService {
    private readonly orderModel;
    private readonly productModel;
    private readonly tenantModel;
    private readonly clientModel;
    private readonly counterModel;
    private readonly telegramService;
    constructor(orderModel: Model<OrderDocument>, productModel: Model<ProductDocument>, tenantModel: Model<TenantDocument>, clientModel: Model<ClientDocument>, counterModel: Model<CounterDocument>, telegramService: TelegramService);
    create(createOrderDto: CreateOrderDto): Promise<OrderDocument>;
    updateStatus(id: string, updateOrderStatusDto: UpdateOrderStatusDto): Promise<OrderDocument>;
    findOne(id: string): Promise<OrderDocument>;
    findAllByTenant(tenantId: string): Promise<OrderDocument[]>;
}
