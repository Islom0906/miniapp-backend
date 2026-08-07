import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Category, CategoryDocument } from './schemas/category.schema';
import { CreateCategoryDto, UpdateCategoryDto } from './dto/create-category.dto';

@Injectable()
export class CategoryService {
  constructor(
    @InjectModel(Category.name) private readonly categoryModel: Model<CategoryDocument>,
  ) {}

  async create(createCategoryDto: CreateCategoryDto): Promise<CategoryDocument> {
    const { tenantId, ...rest } = createCategoryDto;
    const category = new this.categoryModel({
      ...rest,
      tenantId: new Types.ObjectId(tenantId),
    });
    return category.save();
  }

  async findAllByTenant(tenantId: string): Promise<CategoryDocument[]> {
    return this.categoryModel.find({ tenantId: new Types.ObjectId(tenantId), isDeleted: { $ne: true } }).exec();
  }

  async findOne(id: string): Promise<CategoryDocument> {
    const category = await this.categoryModel.findOne({ _id: id, isDeleted: { $ne: true } }).exec();
    if (!category) {
      throw new NotFoundException(`Category with ID "${id}" not found`);
    }
    return category;
  }

  async update(id: string, updateCategoryDto: UpdateCategoryDto): Promise<CategoryDocument> {
    const category = await this.categoryModel.findOneAndUpdate(
      { _id: id, isDeleted: { $ne: true } },
      { $set: updateCategoryDto },
      { new: true },
    ).exec();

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
