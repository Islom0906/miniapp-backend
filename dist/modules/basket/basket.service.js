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
exports.BasketService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const basket_schema_1 = require("./schemas/basket.schema");
const product_schema_1 = require("../product/schemas/product.schema");
let BasketService = class BasketService {
    constructor(basketModel, productModel) {
        this.basketModel = basketModel;
        this.productModel = productModel;
    }
    async getOrCreateBasket(clientId, tenantId) {
        let basket = await this.basketModel.findOne({ clientId: new mongoose_2.Types.ObjectId(clientId) })
            .populate({
            path: 'items.productId',
            populate: { path: 'imageIds', model: 'File' }
        })
            .exec();
        if (!basket) {
            basket = new this.basketModel({
                clientId: new mongoose_2.Types.ObjectId(clientId),
                tenantId: new mongoose_2.Types.ObjectId(tenantId),
                items: [],
            });
            await basket.save();
            basket = await this.basketModel.findOne({ clientId: new mongoose_2.Types.ObjectId(clientId) })
                .populate({
                path: 'items.productId',
                populate: { path: 'imageIds', model: 'File' }
            })
                .exec();
        }
        return basket;
    }
    async addToBasket(clientId, tenantId, productId, variantId, quantityToAdd = 1) {
        const product = await this.productModel.findById(productId).exec();
        if (!product) {
            throw new common_1.NotFoundException(`Mahsulot topilmadi`);
        }
        if (product.tenantId.toString() !== tenantId) {
            throw new common_1.BadRequestException(`Ushbu mahsulot do'konga tegishli emas`);
        }
        if (variantId) {
            const variant = product.variants?.find(v => v._id.toString() === variantId);
            if (!variant) {
                throw new common_1.NotFoundException(`Mahsulot varianti topilmadi`);
            }
            if (variant.inStock === false) {
                throw new common_1.BadRequestException(`Mahsulot varianti omborda qolmagan`);
            }
        }
        else {
            if (product.inStock === false) {
                throw new common_1.BadRequestException(`Mahsulot omborda qolmagan`);
            }
        }
        const basket = await this.getOrCreateBasket(clientId, tenantId);
        const itemIndex = basket.items.findIndex(item => item.productId._id.toString() === productId &&
            (variantId ? item.variantId?.toString() === variantId : !item.variantId));
        if (itemIndex > -1) {
            basket.items[itemIndex].quantity += quantityToAdd;
        }
        else {
            basket.items.push({
                productId: new mongoose_2.Types.ObjectId(productId),
                variantId: variantId ? new mongoose_2.Types.ObjectId(variantId) : undefined,
                quantity: quantityToAdd,
            });
        }
        await basket.save();
        return this.getOrCreateBasket(clientId, tenantId);
    }
    async updateItemQuantity(clientId, tenantId, productId, variantId, quantity) {
        const basket = await this.getOrCreateBasket(clientId, tenantId);
        const itemIndex = basket.items.findIndex(item => item.productId._id.toString() === productId &&
            (variantId ? item.variantId?.toString() === variantId : !item.variantId));
        if (itemIndex > -1) {
            if (quantity <= 0) {
                basket.items.splice(itemIndex, 1);
            }
            else {
                const product = await this.productModel.findById(productId).exec();
                if (!product) {
                    throw new common_1.NotFoundException(`Mahsulot topilmadi`);
                }
                if (variantId) {
                    const variant = product.variants?.find(v => v._id.toString() === variantId);
                    if (!variant || variant.inStock === false) {
                        throw new common_1.BadRequestException(`Mahsulot varianti omborda qolmagan`);
                    }
                }
                else {
                    if (product.inStock === false) {
                        throw new common_1.BadRequestException(`Mahsulot omborda qolmagan`);
                    }
                }
                basket.items[itemIndex].quantity = quantity;
            }
            await basket.save();
        }
        else if (quantity > 0) {
            return this.addToBasket(clientId, tenantId, productId, variantId, quantity);
        }
        return this.getOrCreateBasket(clientId, tenantId);
    }
    async removeItem(clientId, tenantId, productId, variantId) {
        const basket = await this.getOrCreateBasket(clientId, tenantId);
        basket.items = basket.items.filter(item => !(item.productId._id.toString() === productId &&
            (variantId ? item.variantId?.toString() === variantId : !item.variantId)));
        await basket.save();
        return this.getOrCreateBasket(clientId, tenantId);
    }
    async clearBasket(clientId) {
        await this.basketModel.updateOne({ clientId: new mongoose_2.Types.ObjectId(clientId) }, { $set: { items: [] } }).exec();
    }
};
exports.BasketService = BasketService;
exports.BasketService = BasketService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(basket_schema_1.Basket.name)),
    __param(1, (0, mongoose_1.InjectModel)(product_schema_1.Product.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model])
], BasketService);
//# sourceMappingURL=basket.service.js.map