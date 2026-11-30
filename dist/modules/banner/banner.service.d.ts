import { Model } from 'mongoose';
import { Banner, BannerDocument } from './schemas/banner.schema';
import { CreateBannerDto, UpdateBannerDto } from './dto';
import { Product } from '../product/schemas/product.schema';
import { Category } from '../category/schemas/category.schema';
export declare class BannerService {
    private bannerModel;
    private productModel;
    private categoryModel;
    constructor(bannerModel: Model<BannerDocument>, productModel: Model<Product>, categoryModel: Model<Category>);
    create(createBannerDto: CreateBannerDto): Promise<Banner>;
    private enrichBanners;
    findAll(tenantId: string): Promise<any[]>;
    findActive(tenantId: string, lang?: string): Promise<any[]>;
    findOne(id: string, tenantId?: string): Promise<Banner>;
    update(id: string, updateBannerDto: UpdateBannerDto, tenantId?: string): Promise<Banner>;
    remove(id: string, tenantId?: string): Promise<Banner>;
    reorder(bannerId: string, newOrder: number, tenantId?: string): Promise<Banner>;
    toggleActive(id: string, tenantId?: string): Promise<Banner>;
}
