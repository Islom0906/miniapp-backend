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

  async findAll(tenantId: string): Promise<any[]> {
    console.log('[DEBUG] BannerService.findAll: tenantId =', tenantId, typeof tenantId);
    const banners = await this.bannerModel
      .find({ tenantId: new Types.ObjectId(tenantId), isDeleted: { $ne: true } })
      .populate('imageId', 'url name storedName')
      .sort({ displayOrder: 1, createdAt: -1 })
      .lean()
      .exec();

    // Enrich banners with link info and referenced entity data
    return Promise.all(
      banners.map(async (banner) => {
        const enriched: any = { ...banner };

        // Generate link based on linkType
        if (banner.linkType === 'product') {
          enriched.link = `/products/${banner.linkId}`;
          // Populate product data
          const product = await this.productModel
            .findById(banner.linkId)
            .select('title price categoryId')
            .lean()
            .exec();
          enriched.linkedProduct = product;
        } else if (banner.linkType === 'category') {
          enriched.link = `/categories/${banner.linkId}`;
          // Populate category data
          const category = await this.categoryModel
            .findById(banner.linkId)
            .select('name')
            .lean()
            .exec();
          enriched.linkedCategory = category;
        }

        return enriched;
      }),
    );
  }

  async findActive(tenantId: string): Promise<any[]> {
    const banners = await this.bannerModel
      .find({ tenantId: new Types.ObjectId(tenantId), isActive: true, isDeleted: { $ne: true } })
      .populate('imageId', 'url name storedName')
      .sort({ displayOrder: 1, createdAt: -1 })
      .lean()
      .exec();

    // Enrich banners with link info and referenced entity data
    return Promise.all(
      banners.map(async (banner) => {
        const enriched: any = { ...banner };

        // Generate link based on linkType
        if (banner.linkType === 'product') {
          enriched.link = `/products/${banner.linkId}`;
          // Populate product data
          const product = await this.productModel
            .findById(banner.linkId)
            .select('title price categoryId')
            .lean()
            .exec();
          enriched.linkedProduct = product;
        } else if (banner.linkType === 'category') {
          enriched.link = `/categories/${banner.linkId}`;
          // Populate category data
          const category = await this.categoryModel
            .findById(banner.linkId)
            .select('name')
            .lean()
            .exec();
          enriched.linkedCategory = category;
        }

        return enriched;
      }),
    );
  }

  async findOne(id: string, tenantId?: string): Promise<Banner> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid banner ID');
    }

    const query: any = { _id: id, isDeleted: { $ne: true } };
    if (tenantId) {
      query.tenantId = new Types.ObjectId(tenantId);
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

    const query: any = { _id: id, isDeleted: { $ne: true } };
    if (tenantId) {
      query.tenantId = new Types.ObjectId(tenantId);
    }

    const banner = await this.bannerModel
      .findOneAndUpdate(query, updateBannerDto, { new: true })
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
