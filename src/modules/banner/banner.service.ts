import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Banner, BannerDocument } from './schemas/banner.schema';
import { CreateBannerDto, UpdateBannerDto } from './dto';
import { Product } from '../product/schemas/product.schema';
import { Category } from '../category/schemas/category.schema';
import { localizeObject } from '../../common/utils/multilingual-projection.util';

@Injectable()
export class BannerService {
  constructor(
    @InjectModel(Banner.name) private bannerModel: Model<BannerDocument>,
    @InjectModel(Product.name) private productModel: Model<Product>,
    @InjectModel(Category.name) private categoryModel: Model<Category>,
  ) {}

  async create(createBannerDto: CreateBannerDto): Promise<Banner> {
    // Validate that linkType and linkId are consistent
    if (!createBannerDto.linkType || !createBannerDto.linkId) {
      throw new BadRequestException(
        'Both linkType and linkId are required',
      );
    }

    const createdBanner = new this.bannerModel(createBannerDto);
    return createdBanner.save();
  }

  private async enrichBanners(banners: any[]): Promise<any[]> {
    if (!banners || banners.length === 0) return [];

    const productIds: Types.ObjectId[] = [];
    const categoryIds: Types.ObjectId[] = [];

    banners.forEach((banner) => {
      if (banner.linkType === 'product' && banner.linkId && Types.ObjectId.isValid(banner.linkId)) {
        productIds.push(new Types.ObjectId(banner.linkId));
      } else if (banner.linkType === 'category' && banner.linkId && Types.ObjectId.isValid(banner.linkId)) {
        categoryIds.push(new Types.ObjectId(banner.linkId));
      }
    });

    const [products, categories] = await Promise.all([
      productIds.length > 0
        ? this.productModel.find({ _id: { $in: productIds } }).select('title price categoryId').lean().exec()
        : [],
      categoryIds.length > 0
        ? this.categoryModel.find({ _id: { $in: categoryIds } }).select('name').lean().exec()
        : [],
    ]);

    const productMap = new Map<string, any>(products.map((p: any) => [p._id.toString(), p] as [string, any]));
    const categoryMap = new Map<string, any>(categories.map((c: any) => [c._id.toString(), c] as [string, any]));


    return banners.map((banner) => {
      const enriched: any = { ...banner };
      if (banner.linkType === 'product') {
        enriched.link = `/products/${banner.linkId}`;
        enriched.linkedProduct = productMap.get(banner.linkId?.toString()) || null;
      } else if (banner.linkType === 'category') {
        enriched.link = `/categories/${banner.linkId}`;
        enriched.linkedCategory = categoryMap.get(banner.linkId?.toString()) || null;
      }
      return enriched;
    });
  }

  async findAll(tenantId: string): Promise<any[]> {
    if (!Types.ObjectId.isValid(tenantId)) {
      throw new BadRequestException('Invalid tenant ID');
    }
    const banners = await this.bannerModel
      .find({ tenantId: new Types.ObjectId(tenantId), isDeleted: { $ne: true } })
      .populate('imageId', 'url name storedName')
      .sort({ displayOrder: 1, createdAt: -1 })
      .lean()
      .exec();

    return this.enrichBanners(banners);
  }

  async findActive(tenantId: string, lang?: string): Promise<any[]> {
    if (!Types.ObjectId.isValid(tenantId)) {
      throw new BadRequestException('Invalid tenant ID');
    }
    const banners = await this.bannerModel
      .find({ tenantId: new Types.ObjectId(tenantId), isActive: true, isDeleted: { $ne: true } })
      .populate('imageId', 'url name storedName')
      .sort({ displayOrder: 1, createdAt: -1 })
      .lean()
      .exec();

    const enriched = await this.enrichBanners(banners);
    return enriched.map((b) =>
      localizeObject(b, lang, [{ field: 'title' }, { field: 'description' }]),
    );
  }


  async findOne(id: string, tenantId?: string): Promise<Banner> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid banner ID');
    }

    const query: any = { _id: new Types.ObjectId(id), isDeleted: { $ne: true } };
    if (tenantId && Types.ObjectId.isValid(tenantId)) {
      query.tenantId = { $in: [new Types.ObjectId(tenantId), tenantId] };
    }

    const banner = await this.bannerModel
      .findOne(query)
      .populate('imageId', 'url name storedName')
      .exec();

    if (!banner) {
      throw new NotFoundException(`Banner with ID ${id} not found`);
    }

    return banner;
  }

  async update(
    id: string,
    updateBannerDto: UpdateBannerDto,
    tenantId?: string,
  ): Promise<Banner> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid banner ID');
    }

    const query: any = { _id: new Types.ObjectId(id), isDeleted: { $ne: true } };
    if (tenantId && Types.ObjectId.isValid(tenantId)) {
      query.tenantId = { $in: [new Types.ObjectId(tenantId), tenantId] };
    }

    const { tenantId: _, imageId, ...rest } = updateBannerDto;
    const updateData: any = { ...rest };
    if (imageId) {
      updateData.imageId = new Types.ObjectId(imageId);
    }

    const banner = await this.bannerModel
      .findOneAndUpdate(query, { $set: updateData }, { new: true })
      .populate('imageId', 'url name storedName')
      .exec();

    if (!banner) {
      throw new NotFoundException(`Banner with ID ${id} not found`);
    }

    return banner;
  }

  async remove(id: string, tenantId?: string): Promise<Banner> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid banner ID');
    }

    const query: any = { _id: id, isDeleted: { $ne: true } };
    if (tenantId) {
      query.tenantId = new Types.ObjectId(tenantId);
    }

    const banner = await this.bannerModel.findOneAndUpdate(
      query,
      { $set: { isDeleted: true } },
      { new: true }
    ).exec();

    if (!banner) {
      throw new NotFoundException(`Banner with ID ${id} not found`);
    }

    return banner;
  }

  async reorder(
    bannerId: string,
    newOrder: number,
    tenantId?: string,
  ): Promise<Banner> {
    if (!Types.ObjectId.isValid(bannerId)) {
      throw new BadRequestException('Invalid banner ID');
    }

    const query: any = { _id: bannerId, isDeleted: { $ne: true } };
    if (tenantId) {
      query.tenantId = new Types.ObjectId(tenantId);
    }

    const banner = await this.bannerModel
      .findOneAndUpdate(
        query,
        { displayOrder: newOrder },
        { new: true },
      )
      .populate('imageId', 'url name storedName')
      .exec();

    if (!banner) {
      throw new NotFoundException(`Banner with ID ${bannerId} not found`);
    }

    return banner;
  }

  async toggleActive(id: string, tenantId?: string): Promise<Banner> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid banner ID');
    }

    const query: any = { _id: id, isDeleted: { $ne: true } };
    if (tenantId) {
      query.tenantId = new Types.ObjectId(tenantId);
    }

    const banner = await this.bannerModel
      .findOne(query)
      .exec();

    if (!banner) {
      throw new NotFoundException(`Banner with ID ${id} not found`);
    }

    banner.isActive = !banner.isActive;
    await banner.save();

    return this.bannerModel
      .findById(id)
      .populate('imageId', 'url name storedName')
      .exec();
  }
}
