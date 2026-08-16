import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ProductPublicController } from './product-public.controller';
import { ProductService } from './product.service';
import { Product, ProductSchema } from './schemas/product.schema';
import { SearchStatistic, SearchStatisticSchema } from './schemas/search-statistic.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Product.name, schema: ProductSchema },
      { name: SearchStatistic.name, schema: SearchStatisticSchema },
    ]),
  ],
  controllers: [ProductPublicController],
  providers: [ProductService],
  exports: [ProductService, MongooseModule],
})
export class ProductModule {}
