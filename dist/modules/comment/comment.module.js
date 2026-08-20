"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CommentModule = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const comment_schema_1 = require("./schemas/comment.schema");
const comment_service_1 = require("./comment.service");
const comment_public_controller_1 = require("./comment-public.controller");
const comment_controller_1 = require("./comment.controller");
const product_module_1 = require("../product/product.module");
const client_schema_1 = require("../client/schemas/client.schema");
const order_schema_1 = require("../order/schemas/order.schema");
const file_module_1 = require("../../file/file.module");
let CommentModule = class CommentModule {
};
exports.CommentModule = CommentModule;
exports.CommentModule = CommentModule = __decorate([
    (0, common_1.Module)({
        imports: [
            mongoose_1.MongooseModule.forFeature([
                { name: comment_schema_1.Comment.name, schema: comment_schema_1.CommentSchema },
                { name: client_schema_1.Client.name, schema: client_schema_1.ClientSchema },
                { name: order_schema_1.Order.name, schema: order_schema_1.OrderSchema },
            ]),
            product_module_1.ProductModule,
            file_module_1.FileModule,
        ],
        controllers: [comment_public_controller_1.CommentPublicController, comment_controller_1.CommentController],
        providers: [comment_service_1.CommentService],
        exports: [comment_service_1.CommentService, mongoose_1.MongooseModule],
    })
], CommentModule);
//# sourceMappingURL=comment.module.js.map