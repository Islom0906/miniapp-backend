"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrderModule = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const order_service_1 = require("./order.service");
const order_schema_1 = require("./schemas/order.schema");
const counter_schema_1 = require("./schemas/counter.schema");
const client_schema_1 = require("../client/schemas/client.schema");
const product_module_1 = require("../product/product.module");
const tenant_module_1 = require("../tenant/tenant.module");
const telegram_module_1 = require("../telegram/telegram.module");
const basket_module_1 = require("../basket/basket.module");
let OrderModule = class OrderModule {
};
exports.OrderModule = OrderModule;
exports.OrderModule = OrderModule = __decorate([
    (0, common_1.Module)({
        imports: [
            mongoose_1.MongooseModule.forFeature([
                { name: order_schema_1.Order.name, schema: order_schema_1.OrderSchema },
                { name: client_schema_1.Client.name, schema: client_schema_1.ClientSchema },
                { name: counter_schema_1.Counter.name, schema: counter_schema_1.CounterSchema },
            ]),
            product_module_1.ProductModule,
            (0, common_1.forwardRef)(() => tenant_module_1.TenantModule),
            telegram_module_1.TelegramModule,
            basket_module_1.BasketModule,
        ],
        controllers: [],
        providers: [order_service_1.OrderService],
        exports: [order_service_1.OrderService, mongoose_1.MongooseModule],
    })
], OrderModule);
//# sourceMappingURL=order.module.js.map