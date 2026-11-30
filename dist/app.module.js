"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const product_pricing_interceptor_1 = require("./common/interceptors/product-pricing.interceptor");
const user_module_1 = require("./user/user.module");
const config_1 = require("@nestjs/config");
const mongoose_1 = require("@nestjs/mongoose");
const mongo_config_1 = require("./config/mongo.config");
const auth_module_1 = require("./auth/auth.module");
const serve_static_1 = require("@nestjs/serve-static");
const path_1 = require("path");
const file_module_1 = require("./file/file.module");
const schedule_1 = require("@nestjs/schedule");
const tenant_module_1 = require("./modules/tenant/tenant.module");
const category_module_1 = require("./modules/category/category.module");
const product_module_1 = require("./modules/product/product.module");
const order_module_1 = require("./modules/order/order.module");
const telegram_module_1 = require("./modules/telegram/telegram.module");
const banner_module_1 = require("./modules/banner/banner.module");
const client_module_1 = require("./modules/client/client.module");
const dashboard_module_1 = require("./modules/dashboard/dashboard.module");
const partner_module_1 = require("./modules/partner/partner.module");
const comment_module_1 = require("./modules/comment/comment.module");
const basket_module_1 = require("./modules/basket/basket.module");
const pos_module_1 = require("./modules/pos/pos.module");
const translate_module_1 = require("./modules/translate/translate.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            schedule_1.ScheduleModule.forRoot(),
            config_1.ConfigModule.forRoot(),
            serve_static_1.ServeStaticModule.forRoot({
                rootPath: (0, path_1.join)(__dirname, '..', 'swagger-static'),
                serveRoot: process.env.NODE_ENV === 'development' ? '/' : '/swagger',
            }, {
                rootPath: (0, path_1.join)(__dirname, '..', 'medias'),
                serveRoot: '/medias',
            }),
            mongoose_1.MongooseModule.forRootAsync({
                imports: [config_1.ConfigModule],
                inject: [config_1.ConfigService],
                useFactory: mongo_config_1.getMongoDbConfig
            }),
            user_module_1.UserModule,
            auth_module_1.AuthModule,
            file_module_1.FileModule,
            telegram_module_1.TelegramModule,
            tenant_module_1.TenantModule,
            category_module_1.CategoryModule,
            product_module_1.ProductModule,
            order_module_1.OrderModule,
            banner_module_1.BannerModule,
            client_module_1.ClientModule,
            dashboard_module_1.DashboardModule,
            partner_module_1.PartnerModule,
            comment_module_1.CommentModule,
            basket_module_1.BasketModule,
            pos_module_1.PosModule,
            translate_module_1.TranslateModule,
        ],
        providers: [
            {
                provide: core_1.APP_INTERCEPTOR,
                useClass: product_pricing_interceptor_1.ProductPricingInterceptor,
            },
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map