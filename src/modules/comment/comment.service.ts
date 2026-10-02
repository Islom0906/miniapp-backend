import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Comment, CommentDocument } from './schemas/comment.schema';
import { Product, ProductDocument } from '../product/schemas/product.schema';
import { Order, OrderDocument, OrderStatus } from '../order/schemas/order.schema';
import { FileService } from '../../file/file.service';
import { CreateCommentDto } from './dto/create-comment.dto';

@Injectable()
export class CommentService {
  constructor(
    @InjectModel(Comment.name) private readonly commentModel: Model<CommentDocument>,
    @InjectModel(Product.name) private readonly productModel: Model<ProductDocument>,
    @InjectModel(Order.name) private readonly orderModel: Model<OrderDocument>,
    private readonly fileService: FileService,
  ) {}

  async create(
    clientId: string,
    tenantId: string,
    dto: CreateCommentDto,
    images?: Array<Express.Multer.File>,
  ): Promise<Comment> {
    const product = await this.productModel.findOne({
      _id: dto.productId,
      tenantId: new Types.ObjectId(tenantId),
      isDeleted: { $ne: true },
    });

    if (!product) {
      throw new NotFoundException("Mahsulot topilmadi");
    }

    const deliveredOrder = await this.orderModel.findOne({
      clientId: new Types.ObjectId(clientId),
      tenantId: new Types.ObjectId(tenantId),
      'items.productId': new Types.ObjectId(dto.productId),
      status: { $in: [OrderStatus.DELIVERED, OrderStatus.COMPLETED] },
      isDeleted: { $ne: true },
    });

    const isVerifiedBuyer = !!deliveredOrder;

    let imageIds: Types.ObjectId[] = [];
    if (images && images.length > 0) {
      const savedFiles = await this.fileService.uploadFile(images);
      imageIds = savedFiles.map(f => f._id as Types.ObjectId);
    }

    const comment = await this.commentModel.create({
      tenantId: new Types.ObjectId(tenantId),
      productId: new Types.ObjectId(dto.productId),
      clientId: new Types.ObjectId(clientId),
      text: dto.text,
      rating: dto.rating,
      isVerifiedBuyer,
      imageIds,
    });

    await this.updateProductRating(dto.productId);

    return comment;
  }

  async findByProduct(productId: string, page = 1, limit = 10, isVerifiedBuyer?: boolean) {
    const skip = (page - 1) * limit;
    const query: any = {
      productId: new Types.ObjectId(productId),
      isApproved: true,
    };

    if (isVerifiedBuyer !== undefined) {
      query.isVerifiedBuyer = isVerifiedBuyer;
    }

    const [comments, total] = await Promise.all([
      this.commentModel
        .find(query)
        .populate('clientId', 'fullName')
        .populate('imageIds', 'url name storedName')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean()
        .exec(),
      this.commentModel.countDocuments(query).exec(),
    ]);

    return {
      data: comments,
      total,
      page,
      limit,
    };
  }

  async findAllByTenant(tenantId: string, page = 1, limit = 10, productId?: string, isVerifiedBuyer?: boolean) {
    const skip = (page - 1) * limit;
    const query: any = { tenantId: new Types.ObjectId(tenantId) };
    if (productId && Types.ObjectId.isValid(productId)) {
      query.productId = new Types.ObjectId(productId);
    }
    if (isVerifiedBuyer !== undefined) {
      query.isVerifiedBuyer = isVerifiedBuyer;
    }

    const [comments, total] = await Promise.all([
      this.commentModel
        .find(query)
        .populate('clientId', 'fullName phone')
        .populate('productId', 'title price')
        .populate('imageIds', 'url name storedName')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean()
        .exec(),
      this.commentModel.countDocuments(query).exec(),
    ]);

    return {
      data: comments,
      total,
      page,
      limit,
    };
  }


  async toggleApproval(commentId: string, tenantId: string, isApproved: boolean): Promise<Comment> {
    const comment = await this.commentModel.findOne({
      _id: commentId,
      tenantId: new Types.ObjectId(tenantId),
    });

    if (!comment) {
      throw new NotFoundException("Sharh topilmadi");
    }

    comment.isApproved = isApproved;
    await comment.save();

    await this.updateProductRating(comment.productId.toString());

    return comment;
  }

  async remove(commentId: string, tenantId: string): Promise<{ success: boolean }> {
    const comment = await this.commentModel.findOneAndDelete({
      _id: commentId,
      tenantId: new Types.ObjectId(tenantId),
    });

    if (!comment) {
      throw new NotFoundException("Sharh topilmadi");
    }

    await this.updateProductRating(comment.productId.toString());

    return { success: true };
  }

  private async updateProductRating(productId: string): Promise<void> {
    const result = await this.commentModel.aggregate([
      { $match: { productId: new Types.ObjectId(productId), isApproved: true } },
      {
        $group: {
          _id: '$productId',
          averageRating: { $avg: '$rating' },
          reviewsCount: { $sum: 1 },
        },
      },
    ]);

    if (result.length > 0) {
      const { averageRating, reviewsCount } = result[0];
      const roundedRating = Math.round(averageRating * 10) / 10;
      await this.productModel.findByIdAndUpdate(productId, {
        rating: roundedRating,
        reviewsCount: reviewsCount,
      });
    } else {
      await this.productModel.findByIdAndUpdate(productId, {
        rating: 0,
        reviewsCount: 0,
      });
    }
  }
}
