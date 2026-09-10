"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClientModule = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const client_service_1 = require("./client.service");
const client_storefront_controller_1 = require("./client-storefront.controller");
const telegram_webhook_controller_1 = require("./telegram-webhook.controller");
const client_admin_controller_1 = require("./client-admin.controller");
const client_subscription_controller_1 = require("./client-subscription.controller");
const client_subscription_service_1 = require("./client-subscription.service");
const client_schema_1 = require("./schemas/client.schema");
const bot_session_schema_1 = require("./schemas/bot-session.schema");
const client_subscription_schema_1 = require("./schemas/client-subscription.schema");
const product_schema_1 = require("../product/schemas/product.schema");
const tenant_schema_1 = require("../tenant/schemas/tenant.schema");
const telegram_module_1 = require("../telegram/telegram.module");
const auth_module_1 = require("../../auth/auth.module");
const basket_module_1 = require("../basket/basket.module");
let ClientModule = class ClientModule {
};
exports.ClientModule = ClientModule;
exports.ClientModule = ClientModule = __decorate([
    (0, common_1.Module)({
        imports: [
            mongoose_1.MongooseModule.forFeature([
                { name: client_schema_1.Client.name, schema: client_schema_1.ClientSchema },
                { name: bot_session_schema_1.BotSession.name, schema: bot_session_schema_1.BotSessionSchema },
                { name: client_subscription_schema_1.ClientSubscription.name, schema: client_subscription_schema_1.ClientSubscriptionSchema },
                { name: product_schema_1.Product.name, schema: product_schema_1.ProductSchema },
                { name: tenant_schema_1.Tenant.name, schema: tenant_schema_1.TenantSchema },
            ]),
            telegram_module_1.TelegramModule,
            auth_module_1.AuthModule,
            basket_module_1.BasketModule,
        ],
        controllers: [
            client_storefront_controller_1.ClientAuthStorefrontController,
            client_storefront_controller_1.ClientProfileStorefrontController,
            client_storefront_controller_1.ClientFavoritesStorefrontController,
            telegram_webhook_controller_1.ClientTelegramWebhookController,
            client_admin_controller_1.ClientAdminController,
            client_subscription_controller_1.ClientSubscriptionController,
        ],
        providers: [client_service_1.ClientService, client_subscription_service_1.ClientSubscriptionService],
        exports: [client_service_1.ClientService, client_subscription_service_1.ClientSubscriptionService],
    })
], ClientModule);
//# sourceMappingURL=client.module.js.map