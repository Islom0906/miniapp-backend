"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BannerModule = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const banner_service_1 = require("./banner.service");
const banner_controller_1 = require("./banner.controller");
const banner_public_controller_1 = require("./banner-public.controller");
const banner_schema_1 = require("./schemas/banner.schema");
const product_schema_1 = require("../product/schemas/product.schema");
const category_schema_1 = require("../category/schemas/category.schema");
let BannerModule = class BannerModule {
};
exports.BannerModule = BannerModule;
exports.BannerModule = BannerModule = __decorate([
    (0, common_1.Module)({
        imports: [
            mongoose_1.MongooseModule.forFeature([
                { name: banner_schema_1.Banner.name, schema: banner_schema_1.BannerSchema },
                { name: product_schema_1.Product.name, schema: product_schema_1.ProductSchema },
                { name: category_schema_1.Category.name, schema: category_schema_1.CategorySchema },
            ]),
        ],
        controllers: [banner_controller_1.BannerController, banner_public_controller_1.BannerPublicController],
        providers: [banner_service_1.BannerService],
        exports: [banner_service_1.BannerService],
    })
], BannerModule);
//# sourceMappingURL=banner.module.js.map