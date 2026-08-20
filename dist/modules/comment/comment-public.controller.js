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
exports.CommentPublicController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const platform_express_1 = require("@nestjs/platform-express");
const comment_service_1 = require("./comment.service");
const create_comment_dto_1 = require("./dto/create-comment.dto");
const client_jwt_guard_1 = require("../../auth/guards/client-jwt.guard");
let CommentPublicController = class CommentPublicController {
    constructor(commentService) {
        this.commentService = commentService;
    }
    async create(req, dto, images) {
        const clientId = req.user._id.toString();
        const tenantId = req.user.tenantId.toString();
        return this.commentService.create(clientId, tenantId, dto, images);
    }
    async findByProduct(productId, isVerifiedBuyer, page, limit) {
        return this.commentService.findByProduct(productId, page ? Number(page) : 1, limit ? Number(limit) : 10, isVerifiedBuyer);
    }
};
exports.CommentPublicController = CommentPublicController;
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(client_jwt_guard_1.ClientJwtAuthGuard),
    (0, common_1.UseInterceptors)((0, platform_express_1.FilesInterceptor)('images', 5, {
        limits: { fileSize: 5 * 1024 * 1024 },
        fileFilter: (req, file, callback) => {
            if (!file.mimetype.match(/\/(jpg|jpeg|png|webp|gif)$/)) {
                return callback(new common_1.BadRequestException('Faqat rasm fayllari ruxsat etiladi (jpg, jpeg, png, webp, gif)'), false);
            }
            callback(null, true);
        }
    })),
    (0, swagger_1.ApiOperation)({ summary: 'Mahsulotga sharh yozish (Rasm yuklash bilan)' }),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            properties: {
                productId: { type: 'string' },
                text: { type: 'string' },
                rating: { type: 'number' },
                images: {
                    type: 'array',
                    items: { type: 'string', format: 'binary' }
                }
            },
            required: ['productId', 'text', 'rating']
        }
    }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.UploadedFiles)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, create_comment_dto_1.CreateCommentDto,
        Array]),
    __metadata("design:returntype", Promise)
], CommentPublicController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Mahsulot sharhlarini olish' }),
    (0, swagger_1.ApiQuery)({ name: 'productId', required: true }),
    (0, swagger_1.ApiQuery)({ name: 'isVerifiedBuyer', required: false, type: Boolean }),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false }),
    (0, swagger_1.ApiQuery)({ name: 'limit', required: false }),
    __param(0, (0, common_1.Query)('productId')),
    __param(1, (0, common_1.Query)('isVerifiedBuyer')),
    __param(2, (0, common_1.Query)('page')),
    __param(3, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Boolean, String, String]),
    __metadata("design:returntype", Promise)
], CommentPublicController.prototype, "findByProduct", null);
exports.CommentPublicController = CommentPublicController = __decorate([
    (0, swagger_1.ApiTags)('Storefront - Comments'),
    (0, common_1.Controller)('v1/store/comments'),
    __metadata("design:paramtypes", [comment_service_1.CommentService])
], CommentPublicController);
//# sourceMappingURL=comment-public.controller.js.map