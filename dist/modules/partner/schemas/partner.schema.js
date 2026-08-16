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
exports.PartnerSchema = exports.Partner = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const swagger_1 = require("@nestjs/swagger");
let Partner = class Partner {
};
exports.Partner = Partner;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'ID of the tenant (store)' }),
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'Tenant', required: true, index: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Partner.prototype, "tenantId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'ID of the partner image' }),
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'File', required: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Partner.prototype, "image", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Name/Title of the partner', required: false }),
    (0, mongoose_1.Prop)({ type: String, required: false }),
    __metadata("design:type", String)
], Partner.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'External link of the partner', required: false }),
    (0, mongoose_1.Prop)({ type: String, required: false }),
    __metadata("design:type", String)
], Partner.prototype, "link", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Boolean, default: false, index: true }),
    __metadata("design:type", Boolean)
], Partner.prototype, "isDeleted", void 0);
exports.Partner = Partner = __decorate([
    (0, mongoose_1.Schema)({
        timestamps: true,
        toJSON: {
            virtuals: true,
            transform: (doc, ret) => {
                ret.id = ret._id ? ret._id.toString() : '';
                delete ret.__v;
                delete ret.isDeleted;
                return ret;
            },
        },
        toObject: { virtuals: true },
    })
], Partner);
exports.PartnerSchema = mongoose_1.SchemaFactory.createForClass(Partner);
exports.PartnerSchema.index({ tenantId: 1, isDeleted: 1 });
//# sourceMappingURL=partner.schema.js.map