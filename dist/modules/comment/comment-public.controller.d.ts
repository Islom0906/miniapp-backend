import { CommentService } from './comment.service';
import { CreateCommentDto } from './dto/create-comment.dto';
export declare class CommentPublicController {
    private readonly commentService;
    constructor(commentService: CommentService);
    create(req: any, dto: CreateCommentDto, images?: Array<Express.Multer.File>): Promise<import("./schemas/comment.schema").Comment>;
    findByProduct(productId: string, isVerifiedBuyer?: boolean, page?: string, limit?: string): Promise<{
        data: (import("mongoose").Document<unknown, {}, import("mongoose").Document<unknown, {}, import("./schemas/comment.schema").Comment, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/comment.schema").Comment & {
            _id: import("mongoose").Types.ObjectId;
        } & {
            __v: number;
        } & {
            id: string;
        }, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").Document<unknown, {}, import("./schemas/comment.schema").Comment, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/comment.schema").Comment & {
            _id: import("mongoose").Types.ObjectId;
        } & {
            __v: number;
        } & {
            id: string;
        } & Required<{
            _id: import("mongoose").Types.ObjectId;
        }>)[];
        total: number;
        page: number;
        limit: number;
    }>;
}
