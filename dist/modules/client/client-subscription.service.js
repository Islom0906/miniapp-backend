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
exports.ClientSubscriptionService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const client_subscription_schema_1 = require("./schemas/client-subscription.schema");
let ClientSubscriptionService = class ClientSubscriptionService {
    constructor(subscriptionModel) {
        this.subscriptionModel = subscriptionModel;
    }
    async getSubscription(tenantId, clientId) {
        let subscription = await this.subscriptionModel.findOne({
            tenantId: new mongoose_2.Types.ObjectId(tenantId),
            clientId: new mongoose_2.Types.ObjectId(clientId),
        }).exec();
        if (!subscription) {
            subscription = new this.subscriptionModel({
                tenantId: new mongoose_2.Types.ObjectId(tenantId),
                clientId: new mongoose_2.Types.ObjectId(clientId),
                categories: [],
                attributes: {},
                isActive: true,
            });
            await subscription.save();
        }
        return subscription;
    }
    async updateSubscription(tenantId, clientId, dto) {
        const subscription = await this.getSubscription(tenantId, clientId);
        if (dto.categories !== undefined) {
            subscription.categories = dto.categories.map(id => new mongoose_2.Types.ObjectId(id));
        }
        if (dto.minPrice !== undefined) {
            subscription.minPrice = dto.minPrice;
        }
        if (dto.maxPrice !== undefined) {
            subscription.maxPrice = dto.maxPrice;
        }
        if (dto.attributes !== undefined) {
            subscription.attributes = new Map(Object.entries(dto.attributes));
        }
        if (dto.isActive !== undefined) {
            subscription.isActive = dto.isActive;
        }
        return subscription.save();
    }
    async deleteSubscription(tenantId, clientId) {
        const result = await this.subscriptionModel.deleteOne({
            tenantId: new mongoose_2.Types.ObjectId(tenantId),
            clientId: new mongoose_2.Types.ObjectId(clientId),
        }).exec();
        if (result.deletedCount === 0) {
            throw new common_1.NotFoundException('Obuna topilmadi');
        }
    }
    async getMatchingSubscriptions(tenantId, product) {
        const subscriptions = await this.subscriptionModel.find({
            tenantId: new mongoose_2.Types.ObjectId(tenantId),
            isActive: true,
        }).populate('clientId').exec();
        return subscriptions.filter(sub => {
            if (sub.categories && sub.categories.length > 0) {
                const matchesCategory = sub.categories.some(catId => catId.toString() === product.categoryId.toString());
                if (!matchesCategory)
                    return false;
            }
            const priceToCheck = product.discount_price && product.discount_price > 0 ? product.discount_price : product.price;
            if (sub.minPrice !== undefined && sub.minPrice !== null && priceToCheck < sub.minPrice) {
                return false;
            }
            if (sub.maxPrice !== undefined && sub.maxPrice !== null && priceToCheck > sub.maxPrice) {
                return false;
            }
            if (sub.attributes && sub.attributes.size > 0) {
                for (const [key, allowedValues] of sub.attributes.entries()) {
                    const productValue = product.attributes instanceof Map
                        ? product.attributes.get(key)
                        : product.attributes?.[key];
                    if (!productValue || !allowedValues.includes(productValue)) {
                        return false;
                    }
                }
            }
            return true;
        });
    }
};
exports.ClientSubscriptionService = ClientSubscriptionService;
exports.ClientSubscriptionService = ClientSubscriptionService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(client_subscription_schema_1.ClientSubscription.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], ClientSubscriptionService);
//# sourceMappingURL=client-subscription.service.js.map