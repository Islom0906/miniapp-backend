"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductModule = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const product_public_controller_1 = require("./product-public.controller");
const product_service_1 = require("./product.service");
const product_schema_1 = require("./schemas/product.schema");
const search_statistic_schema_1 = require("./schemas/search-statistic.schema");
const tenant_schema_1 = require("../tenant/schemas/tenant.schema");
const client_schema_1 = require("../client/schemas/client.schema");
const client_module_1 = require("../client/client.module");
const telegram_module_1 = require("../telegram/telegram.module");
const file_module_1 = require("../../file/file.module");
const category_schema_1 = require("../category/schemas/category.schema");
let ProductModule = class ProductModule {
};
exports.ProductModule = ProductModule;
exports.ProductModule = ProductModule = __decorate([
    (0, common_1.Module)({
        imports: [
            mongoose_1.MongooseModule.forFeature([
                { name: product_schema_1.Product.name, schema: product_schema_1.ProductSchema },
                { name: search_statistic_schema_1.SearchStatistic.name, schema: search_statistic_schema_1.SearchStatisticSchema },
                { name: tenant_schema_1.Tenant.name, schema: tenant_schema_1.TenantSchema },
                { name: client_schema_1.Client.name, schema: client_schema_1.ClientSchema },
                { name: category_schema_1.Category.name, schema: category_schema_1.CategorySchema },
            ]),
            client_module_1.ClientModule,
            telegram_module_1.TelegramModule,
            file_module_1.FileModule,
        ],
        controllers: [product_public_controller_1.ProductPublicController],
        providers: [product_service_1.ProductService],
        exports: [product_service_1.ProductService, mongoose_1.MongooseModule],
    })
], ProductModule);
//# sourceMappingURL=product.module.js.map