import { Module, forwardRef } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TenantController } from './tenant.controller';
import { SuperAdminController } from './super-admin.controller';
import { TenantAdminController } from './tenant-admin.controller';
import { StorefrontController } from './storefront.controller';
import { TenantService } from './tenant.service';
import { Tenant, TenantSchema } from './schemas/tenant.schema';
import { User, UserSchema } from '../../user/user.model';
import { Order, OrderSchema } from '../order/schemas/order.schema';
import { Client, ClientSchema } from '../client/schemas/client.schema';
import { TelegramModule } from '../telegram/telegram.module';
import { CategoryModule } from '../category/category.module';
import { ProductModule } from '../product/product.module';
import { OrderModule } from '../order/order.module';
import { DashboardModule } from '../dashboard/dashboard.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Tenant.name, schema: TenantSchema },
      { name: User.name, schema: UserSchema },
      { name: Order.name, schema: OrderSchema },
      { name: Client.name, schema: ClientSchema },
    ]),
    TelegramModule,
    CategoryModule,
    ProductModule,
    forwardRef(() => OrderModule),
    DashboardModule,
  ],
  controllers: [
    TenantController,
    SuperAdminController,
    TenantAdminController,
    StorefrontController,
  ],
  providers: [TenantService],
  exports: [TenantService, MongooseModule],
})
export class TenantModule {}
