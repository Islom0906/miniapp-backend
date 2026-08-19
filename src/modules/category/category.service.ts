import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Category, CategoryDocument } from './schemas/category.schema';
import { CreateCategoryDto, UpdateCategoryDto } from './dto/create-category.dto';
import { ProductService } from '../product/product.service';

@Injectable()
export class CategoryService {
  constructor(
    @InjectModel(Category.name) private readonly categoryModel: Model<CategoryDocument>,
    private readonly productService: ProductService,
  ) {}

  async create(createCategoryDto: CreateCategoryDto): Promise<CategoryDocument> {
    const { tenantId, image, ...rest } = createCategoryDto;
    const category = new this.categoryModel({
      ...rest,
      tenantId: new Types.ObjectId(tenantId),
      image: image ? new Types.ObjectId(image) : null,
    });
    const saved = await category.save();
    return saved.populate('image');
  }

  async findAllByTenant(tenantId: string, includeProductCount = false): Promise<any[]> {
    const categories = await this.categoryModel.find({ tenantId: new Types.ObjectId(tenantId), isDeleted: { $ne: true } })
      .populate('image')
      .exec();

    if (!includeProductCount) {
      return categories;
    }

    const countsMap = await this.productService.getProductCountsByCategory(tenantId);
    return categories.map(cat => {
      const plain = cat.toObject() as any;
      plain.productCount = countsMap[plain._id.toString()] || 0;
      return plain;
    });
  }

  async findOne(id: string): Promise<CategoryDocument> {
    const category = await this.categoryModel.findOne({ _id: id, isDeleted: { $ne: true } })
      .populate('image')
      .exec();
    if (!category) {
      throw new NotFoundException(`Category with ID "${id}" not found`);
    }
    return category;
  }

  async update(id: string, updateCategoryDto: UpdateCategoryDto): Promise<CategoryDocument> {
    const updateData: any = { ...updateCategoryDto };
    if (updateCategoryDto.image) {
      updateData.image = new Types.ObjectId(updateCategoryDto.image);
    } else if (updateCategoryDto.image === null) {
      updateData.image = null;
    }

    const category = await this.categoryModel.findOneAndUpdate(
      { _id: id, isDeleted: { $ne: true } },
      { $set: updateData },
      { new: true },
    )
      .populate('image')
      .exec();

    if (!category) {
      throw new NotFoundException(`Category with ID "${id}" not found`);
    }
    return category;
  }

  async remove(id: string): Promise<void> {
    const result = await this.categoryModel.updateOne(
      { _id: id, isDeleted: { $ne: true } },
      { $set: { isDeleted: true } }
    ).exec();
    if (result.matchedCount === 0) {
      throw new NotFoundException(`Category with ID "${id}" not found`);
    }
  }
}
