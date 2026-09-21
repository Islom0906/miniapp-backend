import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CategoryPublicController } from './category-public.controller';
import { CategoryService } from './category.service';
import { Category, CategorySchema } from './schemas/category.schema';
import { ProductModule } from '../product/product.module';

import { Tenant, TenantSchema } from '../tenant/schemas/tenant.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Category.name, schema: CategorySchema },
      { name: Tenant.name, schema: TenantSchema },
    ]),
    ProductModule,
  ],
  controllers: [CategoryPublicController],
  providers: [CategoryService],
  exports: [CategoryService, MongooseModule],
})
export class CategoryModule {}
