import { CommentService } from './comment.service';
import { ToggleApprovalDto } from './dto/toggle-approval.dto';
export declare class CommentController {
    private readonly commentService;
    constructor(commentService: CommentService);
    findAll(tenantId: string, productId?: string, isVerifiedBuyer?: boolean, page?: string, limit?: string): Promise<{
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
    toggleApproval(id: string, tenantId: string, dto: ToggleApprovalDto): Promise<import("./schemas/comment.schema").Comment>;
    remove(id: string, tenantId: string): Promise<{
        success: boolean;
    }>;
}
