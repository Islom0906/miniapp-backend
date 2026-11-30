import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ProductPublicController } from './product-public.controller';
import { ProductService } from './product.service';
import { Product, ProductSchema } from './schemas/product.schema';
import { SearchStatistic, SearchStatisticSchema } from './schemas/search-statistic.schema';
import { Tenant, TenantSchema } from '../tenant/schemas/tenant.schema';
import { Client, ClientSchema } from '../client/schemas/client.schema';
import { ClientModule } from '../client/client.module';
import { TelegramModule } from '../telegram/telegram.module';
import { FileModule } from '../../file/file.module';

import { Category, CategorySchema } from '../category/schemas/category.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Product.name, schema: ProductSchema },
      { name: SearchStatistic.name, schema: SearchStatisticSchema },
      { name: Tenant.name, schema: TenantSchema },
      { name: Client.name, schema: ClientSchema },
      { name: Category.name, schema: CategorySchema },
    ]),
    ClientModule,
    TelegramModule,
    FileModule,
  ],
  controllers: [ProductPublicController],
  providers: [ProductService],
  exports: [ProductService, MongooseModule],
})
export class ProductModule {}

