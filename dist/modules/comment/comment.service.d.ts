import { Model, Types } from 'mongoose';
import { Comment, CommentDocument } from './schemas/comment.schema';
import { ProductDocument } from '../product/schemas/product.schema';
import { OrderDocument } from '../order/schemas/order.schema';
import { FileService } from '../../file/file.service';
import { CreateCommentDto } from './dto/create-comment.dto';
export declare class CommentService {
    private readonly commentModel;
    private readonly productModel;
    private readonly orderModel;
    private readonly fileService;
    constructor(commentModel: Model<CommentDocument>, productModel: Model<ProductDocument>, orderModel: Model<OrderDocument>, fileService: FileService);
    create(clientId: string, tenantId: string, dto: CreateCommentDto, images?: Array<Express.Multer.File>): Promise<Comment>;
    findByProduct(productId: string, page?: number, limit?: number, isVerifiedBuyer?: boolean): Promise<{
        data: (import("mongoose").Document<unknown, {}, import("mongoose").Document<unknown, {}, Comment, {}, import("mongoose").DefaultSchemaOptions> & Comment & {
            _id: Types.ObjectId;
        } & {
            __v: number;
        } & {
            id: string;
        }, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").Document<unknown, {}, Comment, {}, import("mongoose").DefaultSchemaOptions> & Comment & {
            _id: Types.ObjectId;
        } & {
            __v: number;
        } & {
            id: string;
        } & Required<{
            _id: Types.ObjectId;
        }>)[];
        total: number;
        page: number;
        limit: number;
    }>;
    findAllByTenant(tenantId: string, page?: number, limit?: number, productId?: string, isVerifiedBuyer?: boolean): Promise<{
        data: (import("mongoose").Document<unknown, {}, import("mongoose").Document<unknown, {}, Comment, {}, import("mongoose").DefaultSchemaOptions> & Comment & {
            _id: Types.ObjectId;
        } & {
            __v: number;
        } & {
            id: string;
        }, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").Document<unknown, {}, Comment, {}, import("mongoose").DefaultSchemaOptions> & Comment & {
            _id: Types.ObjectId;
        } & {
            __v: number;
        } & {
            id: string;
        } & Required<{
            _id: Types.ObjectId;
        }>)[];
        total: number;
        page: number;
        limit: number;
    }>;
    toggleApproval(commentId: string, tenantId: string, isApproved: boolean): Promise<Comment>;
    remove(commentId: string, tenantId: string): Promise<{
        success: boolean;
    }>;
    private updateProductRating;
}
