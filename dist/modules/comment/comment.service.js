"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CommentService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const comment_schema_1 = require("./schemas/comment.schema");
const product_schema_1 = require("../product/schemas/product.schema");
const order_schema_1 = require("../order/schemas/order.schema");
const file_service_1 = require("../../file/file.service");
let CommentService = class CommentService {
    constructor(commentModel, productModel, orderModel, fileService) {
        this.commentModel = commentModel;
        this.productModel = productModel;
        this.orderModel = orderModel;
        this.fileService = fileService;
    }
    async create(clientId, tenantId, dto, images) {
        const product = await this.productModel.findOne({
            _id: dto.productId,
            tenantId: new mongoose_2.Types.ObjectId(tenantId),
            isDeleted: { $ne: true },
        });
        if (!product) {
            throw new common_1.NotFoundException("Mahsulot topilmadi");
        }
        const deliveredOrder = await this.orderModel.findOne({
            clientId: new mongoose_2.Types.ObjectId(clientId),
            tenantId: new mongoose_2.Types.ObjectId(tenantId),
            'items.productId': new mongoose_2.Types.ObjectId(dto.productId),
            status: { $in: [order_schema_1.OrderStatus.DELIVERED, order_schema_1.OrderStatus.COMPLETED] },
            isDeleted: { $ne: true },
        });
        const isVerifiedBuyer = !!deliveredOrder;
        let imageIds = [];
        if (images && images.length > 0) {
            const savedFiles = await this.fileService.uploadFile(images);
            imageIds = savedFiles.map(f => f._id);
        }
        const comment = await this.commentModel.create({
            tenantId: new mongoose_2.Types.ObjectId(tenantId),
            productId: new mongoose_2.Types.ObjectId(dto.productId),
            clientId: new mongoose_2.Types.ObjectId(clientId),
            text: dto.text,
            rating: dto.rating,
            isVerifiedBuyer,
            imageIds,
        });
        await this.updateProductRating(dto.productId);
        return comment;
    }
    async findByProduct(productId, page = 1, limit = 10, isVerifiedBuyer) {
        const skip = (page - 1) * limit;
        const query = {
            productId: new mongoose_2.Types.ObjectId(productId),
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
    async findAllByTenant(tenantId, page = 1, limit = 10, productId, isVerifiedBuyer) {
        const skip = (page - 1) * limit;
        const query = { tenantId: new mongoose_2.Types.ObjectId(tenantId) };
        if (productId && mongoose_2.Types.ObjectId.isValid(productId)) {
            query.productId = new mongoose_2.Types.ObjectId(productId);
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
    async toggleApproval(commentId, tenantId, isApproved) {
        const comment = await this.commentModel.findOne({
            _id: commentId,
            tenantId: new mongoose_2.Types.ObjectId(tenantId),
        });
        if (!comment) {
            throw new common_1.NotFoundException("Sharh topilmadi");
        }
        comment.isApproved = isApproved;
        await comment.save();
        await this.updateProductRating(comment.productId.toString());
        return comment;
    }
    async remove(commentId, tenantId) {
        const comment = await this.commentModel.findOneAndDelete({
            _id: commentId,
            tenantId: new mongoose_2.Types.ObjectId(tenantId),
        });
        if (!comment) {
            throw new common_1.NotFoundException("Sharh topilmadi");
        }
        await this.updateProductRating(comment.productId.toString());
        return { success: true };
    }
    async updateProductRating(productId) {
        const result = await this.commentModel.aggregate([
            { $match: { productId: new mongoose_2.Types.ObjectId(productId), isApproved: true } },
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
        }
        else {
            await this.productModel.findByIdAndUpdate(productId, {
                rating: 0,
                reviewsCount: 0,
            });
        }
    }
};
exports.CommentService = CommentService;
exports.CommentService = CommentService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(comment_schema_1.Comment.name)),
    __param(1, (0, mongoose_1.InjectModel)(product_schema_1.Product.name)),
    __param(2, (0, mongoose_1.InjectModel)(order_schema_1.Order.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        file_service_1.FileService])
], CommentService);
//# sourceMappingURL=comment.service.js.map