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
exports.ClientSchema = exports.Client = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
let Client = class Client {
};
exports.Client = Client;
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.default.Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Client.prototype, "tenantId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: false, type: Number, index: true }),
    __metadata("design:type", Number)
], Client.prototype, "telegramId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: false, default: null, trim: true }),
    __metadata("design:type", String)
], Client.prototype, "phone", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: false, default: null }),
    __metadata("design:type", String)
], Client.prototype, "password", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: false, default: null }),
    __metadata("design:type", String)
], Client.prototype, "fullName", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: false, default: null }),
    __metadata("design:type", String)
], Client.prototype, "address", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Number, required: false, default: null }),
    __metadata("design:type", Number)
], Client.prototype, "lat", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Number, required: false, default: null }),
    __metadata("design:type", Number)
], Client.prototype, "lng", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [{ type: mongoose_2.default.Schema.Types.ObjectId, ref: 'Product' }], default: [] }),
    __metadata("design:type", Array)
], Client.prototype, "favorites", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Number, default: 0 }),
    __metadata("design:type", Number)
], Client.prototype, "ordersCount", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Number, default: 0 }),
    __metadata("design:type", Number)
], Client.prototype, "totalSpent", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Boolean, default: false, index: true }),
    __metadata("design:type", Boolean)
], Client.prototype, "isActive", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Boolean, default: false, index: true }),
    __metadata("design:type", Boolean)
], Client.prototype, "isBlocked", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: false, default: null }),
    __metadata("design:type", String)
], Client.prototype, "resetPasswordOtp", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: false, default: null, type: Date }),
    __metadata("design:type", Date)
], Client.prototype, "resetPasswordOtpExpires", void 0);
exports.Client = Client = __decorate([
    (0, mongoose_1.Schema)({
        timestamps: true,
        toJSON: {
            virtuals: true,
            transform: (doc, ret) => {
                ret.id = ret._id ? ret._id.toString() : '';
                delete ret.password;
                delete ret.__v;
                return ret;
            },
        },
        toObject: { virtuals: true },
    })
], Client);
exports.ClientSchema = mongoose_1.SchemaFactory.createForClass(Client);
exports.ClientSchema.index({ tenantId: 1, telegramId: 1 }, { unique: true, sparse: true });
exports.ClientSchema.index({ tenantId: 1, phone: 1 }, { unique: true, sparse: true });
exports.ClientSchema.index({ tenantId: 1, isActive: 1, isBlocked: 1, createdAt: -1 });
exports.ClientSchema.index({ favorites: 1 });
//# sourceMappingURL=client.schema.js.map