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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductPricingInterceptor = void 0;
const common_1 = require("@nestjs/common");
const rxjs_1 = require("rxjs");
const operators_1 = require("rxjs/operators");
const tenant_service_1 = require("../../modules/tenant/tenant.service");
let ProductPricingInterceptor = class ProductPricingInterceptor {
    constructor(tenantService) {
        this.tenantService = tenantService;
    }
    intercept(context, next) {
        const request = context.switchToHttp().getRequest();
        const isStorefront = request.url.includes('/v1/store');
        if (!isStorefront) {
            return next.handle();
        }
        return next.handle().pipe((0, operators_1.mergeMap)((data) => {
            if (!data)
                return (0, rxjs_1.from)([data]);
            const tenantId = request.query.tenantId || this.extractTenantId(data);
            if (!tenantId) {
                return (0, rxjs_1.from)([this.stripCostPrice(data)]);
            }
            return (0, rxjs_1.from)(this.tenantService.getActiveRate(tenantId).then(async (rate) => {
                const cleanData = this.stripCostPrice(data);
                if (rate === 1) {
                    return cleanData;
                }
                return this.convertPrices(cleanData, rate);
            }));
        }));
    }
    stripCostPrice(obj) {
        if (!obj || typeof obj !== 'object')
            return obj;
        if (obj instanceof Date)
            return obj;
        if (obj.constructor && (obj.constructor.name === 'ObjectId' || obj.constructor.name === 'ObjectID'))
            return obj;
        if (Array.isArray(obj)) {
            return obj.map(item => this.stripCostPrice(item));
        }
        const plain = obj.toJSON ? obj.toJSON() : obj;
        if (!plain || typeof plain !== 'object')
            return plain;
        const clean = { ...plain };
        if (clean.cost_price !== undefined) {
            delete clean.cost_price;
        }
        if (clean.variants && Array.isArray(clean.variants)) {
            clean.variants = clean.variants.map((v) => {
                const newV = { ...v };
                delete newV.cost_price;
                return newV;
            });
        }
        for (const key of Object.keys(clean)) {
            if (key === '_id' || key === 'id' || key === 'tenantId' || key === 'clientId' || key === 'categoryId') {
                continue;
            }
            clean[key] = this.stripCostPrice(clean[key]);
        }
        return clean;
    }
    extractTenantId(obj) {
        if (!obj || typeof obj !== 'object')
            return null;
        if (obj.tenantId)
            return obj.tenantId.toString();
        if (Array.isArray(obj)) {
            for (const item of obj) {
                const id = this.extractTenantId(item);
                if (id)
                    return id;
            }
        }
        else {
            for (const key of Object.keys(obj)) {
                const id = this.extractTenantId(obj[key]);
                if (id)
                    return id;
            }
        }
        return null;
    }
    convertPrices(obj, rate) {
        if (!obj || typeof obj !== 'object')
            return obj;
        if (obj instanceof Date)
            return obj;
        if (obj.constructor && (obj.constructor.name === 'ObjectId' || obj.constructor.name === 'ObjectID'))
            return obj;
        if (Array.isArray(obj)) {
            return obj.map(item => this.convertPrices(item, rate));
        }
        const isProduct = obj.price !== undefined && obj.title !== undefined && obj.categoryId !== undefined;
        if (isProduct) {
            const plain = obj.toJSON ? obj.toJSON() : obj;
            if (!plain || typeof plain !== 'object')
                return plain;
            const converted = { ...plain };
            converted.price = converted.price * rate;
            if (converted.discount_price) {
                converted.discount_price = converted.discount_price * rate;
            }
            if (converted.variants) {
                converted.variants = converted.variants.map((v) => {
                    const newV = { ...v };
                    if (newV.price)
                        newV.price = newV.price * rate;
                    if (newV.discount_price)
                        newV.discount_price = newV.discount_price * rate;
                    return newV;
                });
            }
            return converted;
        }
        const newObj = { ...obj };
        for (const key of Object.keys(newObj)) {
            if (key === '_id' || key === 'id' || key === 'tenantId' || key === 'clientId' || key === 'categoryId') {
                continue;
            }
            newObj[key] = this.convertPrices(newObj[key], rate);
        }
        return newObj;
    }
};
exports.ProductPricingInterceptor = ProductPricingInterceptor;
exports.ProductPricingInterceptor = ProductPricingInterceptor = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [tenant_service_1.TenantService])
], ProductPricingInterceptor);
//# sourceMappingURL=product-pricing.interceptor.js.map