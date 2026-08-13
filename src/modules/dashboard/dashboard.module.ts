import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { Order, OrderSchema } from '../order/schemas/order.schema';
import { Client, ClientSchema } from '../client/schemas/client.schema';
import { Product, ProductSchema } from '../product/schemas/product.schema';
import { SearchStatistic, SearchStatisticSchema } from '../product/schemas/search-statistic.schema';
import { AuthModule } from '../../auth/auth.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Order.name, schema: OrderSchema },
      { name: Client.name, schema: ClientSchema },
      { name: Product.name, schema: ProductSchema },
      { name: SearchStatistic.name, schema: SearchStatisticSchema },
    ]),
    AuthModule,
  ],
  controllers: [DashboardController],
  providers: [DashboardService],
  exports: [DashboardService],
})
export class DashboardModule {}
