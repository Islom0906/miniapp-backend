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
exports.ClientSubscriptionController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const client_subscription_service_1 = require("./client-subscription.service");
const subscribe_dto_1 = require("./dto/subscribe.dto");
const client_jwt_guard_1 = require("../../auth/guards/client-jwt.guard");
const client_storefront_controller_1 = require("./client-storefront.controller");
let ClientSubscriptionController = class ClientSubscriptionController {
    constructor(subscriptionService) {
        this.subscriptionService = subscriptionService;
    }
    async getSubscription(client) {
        return this.subscriptionService.getSubscription(client.tenantId.toString(), client._id.toString());
    }
    async updateSubscription(client, dto) {
        return this.subscriptionService.updateSubscription(client.tenantId.toString(), client._id.toString(), dto);
    }
    async deleteSubscription(client) {
        await this.subscriptionService.deleteSubscription(client.tenantId.toString(), client._id.toString());
    }
};
exports.ClientSubscriptionController = ClientSubscriptionController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get current client notification subscription filters' }),
    __param(0, (0, client_storefront_controller_1.CurrentClient)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ClientSubscriptionController.prototype, "getSubscription", null);
__decorate([
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Create or update client notification subscription filters' }),
    __param(0, (0, client_storefront_controller_1.CurrentClient)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, subscribe_dto_1.UpdateSubscriptionDto]),
    __metadata("design:returntype", Promise)
], ClientSubscriptionController.prototype, "updateSubscription", null);
__decorate([
    (0, common_1.Delete)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    (0, swagger_1.ApiOperation)({ summary: 'Delete client notification subscription filters' }),
    __param(0, (0, client_storefront_controller_1.CurrentClient)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ClientSubscriptionController.prototype, "deleteSubscription", null);
exports.ClientSubscriptionController = ClientSubscriptionController = __decorate([
    (0, swagger_1.ApiTags)('Storefront - Subscriptions'),
    (0, common_1.Controller)('v1/store/subscriptions'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(client_jwt_guard_1.ClientJwtAuthGuard),
    __metadata("design:paramtypes", [client_subscription_service_1.ClientSubscriptionService])
], ClientSubscriptionController);
//# sourceMappingURL=client-subscription.controller.js.map