"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TenantModule = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const tenant_controller_1 = require("./tenant.controller");
const super_admin_controller_1 = require("./super-admin.controller");
const tenant_admin_controller_1 = require("./tenant-admin.controller");
const storefront_controller_1 = require("./storefront.controller");
const tenant_service_1 = require("./tenant.service");
const tenant_schema_1 = require("./schemas/tenant.schema");
const currency_rate_schema_1 = require("./schemas/currency-rate.schema");
const user_model_1 = require("../../user/user.model");
const order_schema_1 = require("../order/schemas/order.schema");
const client_schema_1 = require("../client/schemas/client.schema");
const telegram_module_1 = require("../telegram/telegram.module");
const category_module_1 = require("../category/category.module");
const product_module_1 = require("../product/product.module");
const order_module_1 = require("../order/order.module");
const dashboard_module_1 = require("../dashboard/dashboard.module");
const partner_module_1 = require("../partner/partner.module");
let TenantModule = class TenantModule {
};
exports.TenantModule = TenantModule;
exports.TenantModule = TenantModule = __decorate([
    (0, common_1.Module)({
        imports: [
            mongoose_1.MongooseModule.forFeature([
                { name: tenant_schema_1.Tenant.name, schema: tenant_schema_1.TenantSchema },
                { name: currency_rate_schema_1.CurrencyRate.name, schema: currency_rate_schema_1.CurrencyRateSchema },
                { name: user_model_1.User.name, schema: user_model_1.UserSchema },
                { name: order_schema_1.Order.name, schema: order_schema_1.OrderSchema },
                { name: client_schema_1.Client.name, schema: client_schema_1.ClientSchema },
            ]),
            telegram_module_1.TelegramModule,
            category_module_1.CategoryModule,
            product_module_1.ProductModule,
            (0, common_1.forwardRef)(() => order_module_1.OrderModule),
            dashboard_module_1.DashboardModule,
            partner_module_1.PartnerModule,
        ],
        controllers: [
            tenant_controller_1.TenantController,
            super_admin_controller_1.SuperAdminController,
            tenant_admin_controller_1.TenantAdminController,
            storefront_controller_1.StorefrontInitController,
            storefront_controller_1.StorefrontOrdersController,
            storefront_controller_1.StorefrontPopularSearchesController,
        ],
        providers: [tenant_service_1.TenantService],
        exports: [tenant_service_1.TenantService, mongoose_1.MongooseModule],
    })
], TenantModule);
//# sourceMappingURL=tenant.module.js.map