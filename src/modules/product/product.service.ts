import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Product, ProductDocument } from './schemas/product.schema';
import { CreateProductDto, UpdateProductDto } from './dto/create-product.dto';
import { SearchStatistic, SearchStatisticDocument } from './schemas/search-statistic.schema';

@Injectable()
export class ProductService {
  private readonly logger = new Logger(ProductService.name);

  constructor(
    @InjectModel(Product.name) private readonly productModel: Model<ProductDocument>,
    @InjectModel(SearchStatistic.name) private readonly searchStatisticModel: Model<SearchStatisticDocument>,
  ) {}

  async create(createProductDto: CreateProductDto): Promise<ProductDocument> {
    const { tenantId, categoryId, imageIds, variants, ...rest } = createProductDto;

    const product = new this.productModel({
      ...rest,
      tenantId: new Types.ObjectId(tenantId),
      categoryId: new Types.ObjectId(categoryId),
      imageIds: imageIds ? imageIds.map(id => new Types.ObjectId(id)) : [],
      variants: variants || [],
    });
    const saved = await product.save();
    return saved.populate('imageIds', 'url name storedName');
  }

  async update(id: string, updateProductDto: UpdateProductDto): Promise<ProductDocument> {
    const { categoryId, imageIds, variants, ...rest } = updateProductDto;
    
    const updateData: any = { ...rest };
    if (categoryId) {
      updateData.categoryId = new Types.ObjectId(categoryId);
    }
    if (imageIds !== undefined) {
      updateData.imageIds = imageIds ? imageIds.map(id => new Types.ObjectId(id)) : [];
    }
    if (variants !== undefined) {
      updateData.variants = variants || [];
    }

    const product = await this.productModel.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true },
    )
      .populate('imageIds', 'url name storedName')
      .exec();

    if (!product) {
      throw new NotFoundException(`Product with ID "${id}" not found`);
    }
    return product;
  }

  async findOne(id: string): Promise<ProductDocument> {
    const product = await this.productModel.findOne({ _id: id, isDeleted: { $ne: true } })
      .populate('imageIds', 'url name storedName')
      .exec();
    if (!product) {
      throw new NotFoundException(`Product with ID "${id}" not found`);
    }

    // Increment view count and await it to prevent issues in serverless (e.g. Vercel) environments
    await this.productModel.findByIdAndUpdate(id, { $inc: { viewsCount: 1 } }).exec()
      .catch(err => this.logger.error(`Failed to increment viewsCount for product ${id}`, err));

    // Update in-memory value for the current response
    product.viewsCount = (product.viewsCount || 0) + 1;

    return product;
  }

  async remove(id: string): Promise<void> {
    const result = await this.productModel.updateOne(
      { _id: id, isDeleted: { $ne: true } },
      { $set: { isDeleted: true } }
    ).exec();
    if (result.matchedCount === 0) {
      throw new NotFoundException(`Product with ID "${id}" not found`);
    }
  }

  /**
   * Search and filter products dynamically under a specific tenant.
   * Path: GET /products/search
   * Supports querying by tenantId, optional categoryId, price range, and dynamic filter key-values.
   */
  async search(
    tenantId: string,
    categoryId?: string,
    filters?: Record<string, string>,
    minPrice?: number,
    maxPrice?: number,
    search?: string,
    page?: number,
    limit?: number,
    onlyInStock = false,
  ): Promise<{ data: ProductDocument[]; pagination: { total: number; page: number; limit: number; totalPages: number } }> {
    const pageNum = page ? Number(page) : 1;
    const limitNum = limit ? Number(limit) : 10;
    const skip = (pageNum - 1) * limitNum;

    const query: any = {
      tenantId: new Types.ObjectId(tenantId),
      isDeleted: { $ne: true }
    };

    if (onlyInStock) {
      query.inStock = { $ne: false };
    }

    if (search) {
      query.title = { $regex: search, $options: 'i' };

      const trimmedSearch = search.trim();
      if (trimmedSearch.length >= 2) {
        const normalized = trimmedSearch.toLowerCase();
        this.searchStatisticModel.updateOne(
          { tenantId: new Types.ObjectId(tenantId), query: normalized },
          {
            $inc: { count: 1 },
            $set: { lastSearchedAt: new Date() },
            $setOnInsert: { isActive: true }
          },
          { upsert: true }
        ).exec().catch(err => this.logger.error(`Failed to log search query "${normalized}" for tenant ${tenantId}`, err));
      }
    }

    if (categoryId) {
      query.categoryId = new Types.ObjectId(categoryId);
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      query.price = {};
      if (minPrice !== undefined) {
        query.price.$gte = minPrice;
      }
      if (maxPrice !== undefined) {
        query.price.$lte = maxPrice;
      }
    }

    if (filters) {
      for (const [key, value] of Object.entries(filters)) {
        // Exclude system parameters from dynamic attribute matching
        if (
          key !== 'tenantId' &&
          key !== 'categoryId' &&
          key !== 'minPrice' &&
          key !== 'maxPrice' &&
          key !== 'search' &&
          key !== 'page' &&
          key !== 'limit'
        ) {
          if (Array.isArray(value)) {
            query[`attributes.${key}`] = { $in: value };
          } else {
            query[`attributes.${key}`] = value;
          }
        }
      }
    }

    const [data, total] = await Promise.all([
      this.productModel
        .find(query)
        .skip(skip)
        .limit(limitNum)
        .populate('imageIds', 'url name storedName')
        .exec(),
      this.productModel.countDocuments(query).exec(),
    ]);

    return {
      data,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    };
  }

  async findAllByTenant(tenantId: string): Promise<ProductDocument[]> {
    return this.productModel.find({ tenantId: new Types.ObjectId(tenantId), isDeleted: { $ne: true } })
      .populate('imageIds', 'url name storedName')
      .exec();
  }

  async getPriceRange(tenantId: string, categoryId?: string): Promise<{ minPrice: number; maxPrice: number }> {
    const match: any = {
      tenantId: new Types.ObjectId(tenantId),
      isDeleted: { $ne: true },
      price: { $exists: true, $ne: null }
    };

    if (categoryId) {
      match.categoryId = new Types.ObjectId(categoryId);
    }

    const result = await this.productModel.aggregate([
      { $match: match },
      {
        $group: {
          _id: null,
          minPrice: { $min: '$price' },
          maxPrice: { $max: '$price' },
        },
      },
    ]).exec();

    if (!result || result.length === 0) {
      return { minPrice: 0, maxPrice: 0 };
    }

    return {
      minPrice: result[0].minPrice ?? 0,
      maxPrice: result[0].maxPrice ?? 0,
    };
  }

  async getAvailableFilters(tenantId: string, categoryId?: string): Promise<Record<string, string[]>> {
    const match: any = {
      tenantId: new Types.ObjectId(tenantId),
      isDeleted: { $ne: true },
      attributes: { $exists: true, $ne: null }
    };

    if (categoryId) {
      match.categoryId = new Types.ObjectId(categoryId);
    }

    const result = await this.productModel.aggregate([
      { $match: match },
      { $project: { attributesArray: { $objectToArray: '$attributes' } } },
      { $unwind: '$attributesArray' },
      {
        $group: {
          _id: '$attributesArray.k',
          values: { $addToSet: '$attributesArray.v' }
        }
      }
    ]).exec();

    const filters: Record<string, string[]> = {};
    if (result && result.length > 0) {
      for (const item of result) {
        if (item._id && item.values) {
          filters[item._id] = item.values;
        }
      }
    }

    return filters;
  }

  async getPopularSearches(tenantId: string, limit = 10): Promise<SearchStatisticDocument[]> {
    return this.searchStatisticModel
      .find({
        tenantId: new Types.ObjectId(tenantId),
        isActive: { $ne: false },
      })
      .sort({ count: -1 })
      .limit(limit)
      .exec();
  }

  async getPopularProducts(tenantId: string, limit = 10): Promise<ProductDocument[]> {
    return this.productModel
      .find({
        tenantId: new Types.ObjectId(tenantId),
        isDeleted: { $ne: true },
        viewsCount: { $gt: 0 }
      })
      .sort({ viewsCount: -1 })
      .limit(limit)
      .populate('imageIds', 'url name storedName')
      .exec();
  }

  async updateBulkDiscount(productIds: string[], discountPercent: number): Promise<{ success: boolean; modifiedCount: number }> {
    const objectIds = productIds.map(id => new Types.ObjectId(id));

    let result;
    if (discountPercent === 0) {
      result = await this.productModel.updateMany(
        { _id: { $in: objectIds } },
        { $set: { discount_price: 0 } }
      ).exec();
    } else {
      result = await this.productModel.updateMany(
        { _id: { $in: objectIds } },
        [
          {
            $set: {
              discount_price: {
                $round: [
                  {
                    $subtract: [
                      '$price',
                      { $multiply: ['$price', discountPercent / 100] }
                    ]
                  },
                  2
                ]
              }
            }
          }
        ],
        { updatePipeline: true }
      ).exec();
    }

    return {
      success: true,
      modifiedCount: result.modifiedCount,
    };
  }

  async updateBulkStock(productIds: string[], inStock: boolean): Promise<{ success: boolean; modifiedCount: number }> {
    const objectIds = productIds.map(id => new Types.ObjectId(id));
    const result = await this.productModel.updateMany(
      { _id: { $in: objectIds } },
      { $set: { inStock } }
    ).exec();

    return {
      success: true,
      modifiedCount: result.modifiedCount,
    };
  }
}
