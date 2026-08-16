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
exports.ClientStorefrontController = exports.CurrentClient = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const client_service_1 = require("./client.service");
const register_client_dto_1 = require("./dto/register-client.dto");
const login_client_dto_1 = require("./dto/login-client.dto");
const update_client_profile_dto_1 = require("./dto/update-client-profile.dto");
const change_password_dto_1 = require("./dto/change-password.dto");
const client_jwt_guard_1 = require("../../auth/guards/client-jwt.guard");
const common_2 = require("@nestjs/common");
exports.CurrentClient = (0, common_2.createParamDecorator)((data, ctx) => {
    const request = ctx.switchToHttp().getRequest();
    const client = request.user;
    return data ? client?.[data] : client;
});
let ClientStorefrontController = class ClientStorefrontController {
    constructor(clientService) {
        this.clientService = clientService;
    }
    async register(dto) {
        return this.clientService.register(dto);
    }
    async login(dto) {
        return this.clientService.login(dto);
    }
    async getProfile(clientId) {
        return this.clientService.getProfile(clientId.toString());
    }
    async updateProfile(clientId, dto) {
        return this.clientService.updateProfile(clientId.toString(), dto);
    }
    async changePassword(clientId, dto) {
        await this.clientService.changePassword(clientId.toString(), dto);
        return { success: true, message: 'Parol muvaffaqiyatli o\'zgartirildi' };
    }
    async getFavorites(clientId) {
        return this.clientService.getFavorites(clientId.toString());
    }
    async toggleFavorite(clientId, productId) {
        return this.clientService.toggleFavorite(clientId.toString(), productId);
    }
};
exports.ClientStorefrontController = ClientStorefrontController;
__decorate([
    (0, common_1.Post)('auth/register'),
    (0, swagger_1.ApiTags)('Storefront - Auth'),
    (0, swagger_1.ApiOperation)({ summary: 'Register a new client' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [register_client_dto_1.RegisterClientDto]),
    __metadata("design:returntype", Promise)
], ClientStorefrontController.prototype, "register", null);
__decorate([
    (0, common_1.Post)('auth/login'),
    (0, swagger_1.ApiTags)('Storefront - Auth'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Login client' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [login_client_dto_1.LoginClientDto]),
    __metadata("design:returntype", Promise)
], ClientStorefrontController.prototype, "login", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(client_jwt_guard_1.ClientJwtAuthGuard),
    (0, common_1.Get)('profile'),
    (0, swagger_1.ApiTags)('Storefront - Profile'),
    (0, swagger_1.ApiOperation)({ summary: 'Get current client profile' }),
    __param(0, (0, exports.CurrentClient)('_id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ClientStorefrontController.prototype, "getProfile", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(client_jwt_guard_1.ClientJwtAuthGuard),
    (0, common_1.Patch)('profile/update'),
    (0, swagger_1.ApiTags)('Storefront - Profile'),
    (0, swagger_1.ApiOperation)({ summary: 'Update client profile' }),
    __param(0, (0, exports.CurrentClient)('_id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_client_profile_dto_1.UpdateClientProfileDto]),
    __metadata("design:returntype", Promise)
], ClientStorefrontController.prototype, "updateProfile", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(client_jwt_guard_1.ClientJwtAuthGuard),
    (0, common_1.Patch)('profile/change-password'),
    (0, swagger_1.ApiTags)('Storefront - Profile'),
    (0, swagger_1.ApiOperation)({ summary: 'Change client password' }),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, exports.CurrentClient)('_id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, change_password_dto_1.ChangeClientPasswordDto]),
    __metadata("design:returntype", Promise)
], ClientStorefrontController.prototype, "changePassword", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(client_jwt_guard_1.ClientJwtAuthGuard),
    (0, common_1.Get)('favorites'),
    (0, swagger_1.ApiTags)('Storefront - Favorites'),
    (0, swagger_1.ApiOperation)({ summary: 'Get client favorite products list' }),
    __param(0, (0, exports.CurrentClient)('_id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ClientStorefrontController.prototype, "getFavorites", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(client_jwt_guard_1.ClientJwtAuthGuard),
    (0, common_1.Post)('favorites/:productId'),
    (0, swagger_1.ApiTags)('Storefront - Favorites'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Toggle favorite status of a product' }),
    __param(0, (0, exports.CurrentClient)('_id')),
    __param(1, (0, common_1.Param)('productId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], ClientStorefrontController.prototype, "toggleFavorite", null);
exports.ClientStorefrontController = ClientStorefrontController = __decorate([
    (0, common_1.Controller)('v1/store'),
    __metadata("design:paramtypes", [client_service_1.ClientService])
], ClientStorefrontController);
//# sourceMappingURL=client-storefront.controller.js.map