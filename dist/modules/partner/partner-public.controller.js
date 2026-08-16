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
exports.PartnerPublicController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const partner_service_1 = require("./partner.service");
let PartnerPublicController = class PartnerPublicController {
    constructor(partnerService) {
        this.partnerService = partnerService;
    }
    async findAll(tenantId) {
        if (!tenantId) {
            throw new common_1.BadRequestException('tenantId query parameter is required');
        }
        return this.partnerService.findAllByTenant(tenantId);
    }
};
exports.PartnerPublicController = PartnerPublicController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Retrieve all partners by Tenant ID (Storefront)' }),
    (0, swagger_1.ApiQuery)({ name: 'tenantId', required: true, description: 'Tenant ID' }),
    __param(0, (0, common_1.Query)('tenantId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], PartnerPublicController.prototype, "findAll", null);
exports.PartnerPublicController = PartnerPublicController = __decorate([
    (0, swagger_1.ApiTags)('Storefront - Partners'),
    (0, common_1.Controller)('v1/store/partners'),
    __metadata("design:paramtypes", [partner_service_1.PartnerService])
], PartnerPublicController);
//# sourceMappingURL=partner-public.controller.js.map