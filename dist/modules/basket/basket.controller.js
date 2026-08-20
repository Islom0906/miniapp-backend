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
exports.BasketController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const basket_service_1 = require("./basket.service");
const basket_dto_1 = require("./dto/basket.dto");
const client_jwt_guard_1 = require("../../auth/guards/client-jwt.guard");
let BasketController = class BasketController {
    constructor(basketService) {
        this.basketService = basketService;
    }
    async getBasket(req) {
        const clientId = req.user._id.toString();
        const tenantId = req.user.tenantId.toString();
        return this.basketService.getOrCreateBasket(clientId, tenantId);
    }
    async addToBasket(req, dto) {
        const clientId = req.user._id.toString();
        const tenantId = req.user.tenantId.toString();
        return this.basketService.addToBasket(clientId, tenantId, dto.productId, dto.variantId, dto.quantity || 1);
    }
    async updateItemQuantity(req, dto) {
        const clientId = req.user._id.toString();
        const tenantId = req.user.tenantId.toString();
        return this.basketService.updateItemQuantity(clientId, tenantId, dto.productId, dto.variantId, dto.quantity);
    }
    async removeItem(req, productId, variantId) {
        const clientId = req.user._id.toString();
        const tenantId = req.user.tenantId.toString();
        return this.basketService.removeItem(clientId, tenantId, productId, variantId);
    }
    async clearBasket(req) {
        const clientId = req.user._id.toString();
        await this.basketService.clearBasket(clientId);
        return { success: true, message: 'Savat tozalandi' };
    }
};
exports.BasketController = BasketController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Mijoz savatini ko\'rish' }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BasketController.prototype, "getBasket", null);
__decorate([
    (0, common_1.Post)('add'),
    (0, swagger_1.ApiOperation)({ summary: 'Savatga mahsulot qo\'shish' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, basket_dto_1.AddToBasketDto]),
    __metadata("design:returntype", Promise)
], BasketController.prototype, "addToBasket", null);
__decorate([
    (0, common_1.Put)('update'),
    (0, swagger_1.ApiOperation)({ summary: 'Savatdagi mahsulot miqdorini o\'zgartirish' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, basket_dto_1.UpdateBasketItemDto]),
    __metadata("design:returntype", Promise)
], BasketController.prototype, "updateItemQuantity", null);
__decorate([
    (0, common_1.Delete)('remove'),
    (0, swagger_1.ApiOperation)({ summary: 'Savatdan mahsulotni o\'chirish' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('productId')),
    __param(2, (0, common_1.Query)('variantId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], BasketController.prototype, "removeItem", null);
__decorate([
    (0, common_1.Delete)('clear'),
    (0, swagger_1.ApiOperation)({ summary: 'Savatni tozalash' }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BasketController.prototype, "clearBasket", null);
exports.BasketController = BasketController = __decorate([
    (0, swagger_1.ApiTags)('Storefront - Basket'),
    (0, common_1.Controller)('v1/store/basket'),
    (0, common_1.UseGuards)(client_jwt_guard_1.ClientJwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    __metadata("design:paramtypes", [basket_service_1.BasketService])
], BasketController);
//# sourceMappingURL=basket.controller.js.map