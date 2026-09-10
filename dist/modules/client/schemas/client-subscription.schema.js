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
exports.ClientSubscriptionSchema = exports.ClientSubscription = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
let ClientSubscription = class ClientSubscription {
};
exports.ClientSubscription = ClientSubscription;
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.default.Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], ClientSubscription.prototype, "tenantId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.default.Schema.Types.ObjectId, ref: 'Client', required: true, index: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], ClientSubscription.prototype, "clientId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [{ type: mongoose_2.default.Schema.Types.ObjectId, ref: 'Category' }], default: [] }),
    __metadata("design:type", Array)
], ClientSubscription.prototype, "categories", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Number, required: false }),
    __metadata("design:type", Number)
], ClientSubscription.prototype, "minPrice", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Number, required: false }),
    __metadata("design:type", Number)
], ClientSubscription.prototype, "maxPrice", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Map, of: [String], default: {} }),
    __metadata("design:type", Map)
], ClientSubscription.prototype, "attributes", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Boolean, default: true }),
    __metadata("design:type", Boolean)
], ClientSubscription.prototype, "isActive", void 0);
exports.ClientSubscription = ClientSubscription = __decorate([
    (0, mongoose_1.Schema)({
        timestamps: true,
        toJSON: {
            virtuals: true,
            transform: (doc, ret) => {
                ret.id = ret._id ? ret._id.toString() : '';
                delete ret.__v;
                return ret;
            },
        },
        toObject: { virtuals: true },
    })
], ClientSubscription);
exports.ClientSubscriptionSchema = mongoose_1.SchemaFactory.createForClass(ClientSubscription);
exports.ClientSubscriptionSchema.index({ tenantId: 1, clientId: 1 });
exports.ClientSubscriptionSchema.index({ tenantId: 1, isActive: 1 });
//# sourceMappingURL=client-subscription.schema.js.map