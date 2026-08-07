import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BannerService } from './banner.service';
import { BannerController } from './banner.controller';
import { BannerPublicController } from './banner-public.controller';
import { Banner, BannerSchema } from './schemas/banner.schema';
import { Product, ProductSchema } from '../product/schemas/product.schema';
import { Category, CategorySchema } from '../category/schemas/category.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Banner.name, schema: BannerSchema },
      { name: Product.name, schema: ProductSchema },
      { name: Category.name, schema: CategorySchema },
    ]),
  ],
  controllers: [BannerController, BannerPublicController],
  providers: [BannerService],
  exports: [BannerService],
})
export class BannerModule {}
