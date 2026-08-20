import { Module, forwardRef } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { OrderService } from './order.service';
import { Order, OrderSchema } from './schemas/order.schema';
import { Counter, CounterSchema } from './schemas/counter.schema';
import { Client, ClientSchema } from '../client/schemas/client.schema';
import { ProductModule } from '../product/product.module';
import { TenantModule } from '../tenant/tenant.module';
import { TelegramModule } from '../telegram/telegram.module';
import { BasketModule } from '../basket/basket.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Order.name, schema: OrderSchema },
      { name: Client.name, schema: ClientSchema },
      { name: Counter.name, schema: CounterSchema },
    ]),
    ProductModule,
    forwardRef(() => TenantModule),
    TelegramModule,
    BasketModule,
  ],
  controllers: [],
  providers: [OrderService],
  exports: [OrderService, MongooseModule],
})
export class OrderModule {}
