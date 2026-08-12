import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Product, ProductDocument } from './schemas/product.schema';
import { CreateProductDto, UpdateProductDto } from './dto/create-product.dto';

@Injectable()
export class ProductService {
  constructor(
    @InjectModel(Product.name) private readonly productModel: Model<ProductDocument>,
  ) {}

  async create(createProductDto: CreateProductDto): Promise<ProductDocument> {
    const { tenantId, categoryId, imageIds, ...rest } = createProductDto;
    const product = new this.productModel({
      ...rest,
      tenantId: new Types.ObjectId(tenantId),
      categoryId: new Types.ObjectId(categoryId),
      imageIds: imageIds ? imageIds.map(id => new Types.ObjectId(id)) : [],
    });
    const saved = await product.save();
    return saved.populate('imageIds', 'url name storedName');
  }

  async update(id: string, updateProductDto: UpdateProductDto): Promise<ProductDocument> {
    const { categoryId, imageIds, ...rest } = updateProductDto;
    
    const updateData: any = { ...rest };
    if (categoryId) {
      updateData.categoryId = new Types.ObjectId(categoryId);
    }
    if (imageIds !== undefined) {
      updateData.imageIds = imageIds ? imageIds.map(id => new Types.ObjectId(id)) : [];
    }

    const product = await this.productModel.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true },
    ).populate('imageIds', 'url name storedName').exec();

    if (!product) {
      throw new NotFoundException(`Product with ID "${id}" not found`);
    }
    return product;
  }

  async findOne(id: string): Promise<ProductDocument> {
    const product = await this.productModel.findOne({ _id: id, isDeleted: { $ne: true } }).populate('imageIds', 'url name storedName').exec();
    if (!product) {
      throw new NotFoundException(`Product with ID "${id}" not found`);
    }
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
  ): Promise<ProductDocument[]> {
    const query: any = {
      tenantId: new Types.ObjectId(tenantId),
      isDeleted: { $ne: true }
    };

    if (search) {
      query.title = { $regex: search, $options: 'i' };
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
          key !== 'search'
        ) {
          query[`attributes.${key}`] = value;
        }
      }
    }

    return this.productModel.find(query).populate('imageIds', 'url name storedName').exec();
  }

  async findAllByTenant(tenantId: string): Promise<ProductDocument[]> {
    return this.productModel.find({ tenantId: new Types.ObjectId(tenantId), isDeleted: { $ne: true } }).populate('imageIds', 'url name storedName').exec();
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
}
