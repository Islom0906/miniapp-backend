import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PosRegister, PosRegisterSchema } from './schemas/pos-register.schema';
import { PosShift, PosShiftSchema } from './schemas/pos-shift.schema';
import { PosRefund, PosRefundSchema } from './schemas/pos-refund.schema';
import { Order, OrderSchema } from '../order/schemas/order.schema';
import { Product, ProductSchema } from '../product/schemas/product.schema';
import { Tenant, TenantSchema } from '../tenant/schemas/tenant.schema';
import { User, UserSchema } from '../../user/user.model';
import { ProductModule } from '../product/product.module';
import { TelegramModule } from '../telegram/telegram.module';
import { PosController } from './pos.controller';
import { PosService } from './pos.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: PosRegister.name, schema: PosRegisterSchema },
      { name: PosShift.name, schema: PosShiftSchema },
      { name: PosRefund.name, schema: PosRefundSchema },
      { name: Order.name, schema: OrderSchema },
      { name: Product.name, schema: ProductSchema },
      { name: Tenant.name, schema: TenantSchema },
      { name: User.name, schema: UserSchema },
    ]),
    ProductModule,
    TelegramModule,
  ],
  controllers: [PosController],
  providers: [PosService],
  exports: [PosService],
})
export class PosModule {}
