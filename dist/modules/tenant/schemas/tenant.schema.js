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
exports.TenantSchema = exports.Tenant = exports.PosSettingsSchema = exports.PosSettings = exports.AdvantageSchema = exports.Advantage = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
let Advantage = class Advantage {
};
exports.Advantage = Advantage;
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.default.Schema.Types.ObjectId, ref: 'File', required: false, default: null }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Advantage.prototype, "icon", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], Advantage.prototype, "title", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], Advantage.prototype, "text", void 0);
exports.Advantage = Advantage = __decorate([
    (0, mongoose_1.Schema)({ _id: false })
], Advantage);
exports.AdvantageSchema = mongoose_1.SchemaFactory.createForClass(Advantage);
let PosSettings = class PosSettings {
};
exports.PosSettings = PosSettings;
__decorate([
    (0, mongoose_1.Prop)({ type: String, default: "Do'konimizga xush kelibsiz!" }),
    __metadata("design:type", String)
], PosSettings.prototype, "receiptHeader", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, default: "Xaridingiz uchun rahmat! Qaytarish 14 kun ichida." }),
    __metadata("design:type", String)
], PosSettings.prototype, "receiptFooter", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Number, enum: [58, 80], default: 58 }),
    __metadata("design:type", Number)
], PosSettings.prototype, "receiptPaperWidth", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: [String],
        enum: ['CASH', 'CARD', 'QR', 'SPLIT'],
        default: ['CASH', 'CARD', 'QR', 'SPLIT'],
    }),
    __metadata("design:type", Array)
], PosSettings.prototype, "allowedPaymentMethods", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Boolean, default: true }),
    __metadata("design:type", Boolean)
], PosSettings.prototype, "enableBarcodeScanner", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Boolean, default: true }),
    __metadata("design:type", Boolean)
], PosSettings.prototype, "enableAutoPrintReceipt", void 0);
exports.PosSettings = PosSettings = __decorate([
    (0, mongoose_1.Schema)({ _id: false })
], PosSettings);
exports.PosSettingsSchema = mongoose_1.SchemaFactory.createForClass(PosSettings);
let Tenant = class Tenant {
};
exports.Tenant = Tenant;
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], Tenant.prototype, "name", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, enum: ['pos_only', 'online_only', 'hybrid'], default: 'hybrid', index: true }),
    __metadata("design:type", String)
], Tenant.prototype, "salesChannelMode", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: exports.PosSettingsSchema, default: () => ({}) }),
    __metadata("design:type", PosSettings)
], Tenant.prototype, "posSettings", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, enum: ['USD', 'UZS'], default: 'UZS' }),
    __metadata("design:type", String)
], Tenant.prototype, "currency", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.default.Schema.Types.ObjectId, ref: 'File', required: false, default: null }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Tenant.prototype, "logo", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.default.Schema.Types.ObjectId, ref: 'User', required: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Tenant.prototype, "ownerId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: false, default: null }),
    __metadata("design:type", String)
], Tenant.prototype, "botToken", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: false, default: null }),
    __metadata("design:type", String)
], Tenant.prototype, "botUsername", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, enum: ['ACTIVE', 'PAUSED', 'EXPIRED'], default: 'ACTIVE' }),
    __metadata("design:type", String)
], Tenant.prototype, "subscriptionStatus", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: false }),
    __metadata("design:type", String)
], Tenant.prototype, "ownerName", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Number }),
    __metadata("design:type", Number)
], Tenant.prototype, "ownerChatId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Number, required: false, default: null }),
    __metadata("design:type", Number)
], Tenant.prototype, "telegramGroupId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: false, default: null }),
    __metadata("design:type", String)
], Tenant.prototype, "telegramGroupTitle", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: false, default: "Bizning do'konimizga xush kelibsiz! Biz mijozlarimizga eng yaxshi xizmatlarni taqdim etamiz." }),
    __metadata("design:type", String)
], Tenant.prototype, "about", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: [exports.AdvantageSchema],
        default: [
            {
                icon: null,
                title: "Tezkor yetkazib berish",
                text: "Buyurtmangizni tez fursatlarda manzilingizga yetkazib beramiz."
            },
            {
                icon: null,
                title: "Hamyonbop narxlar",
                text: "Bizda sifatli mahsulotlar hamisha hamyonbop narxda."
            },
            {
                icon: null,
                title: "Sifat kafolati",
                text: "Har bir sotilgan mahsulotimiz sifatiga to'liq kafolat beramiz."
            }
        ]
    }),
    __metadata("design:type", Array)
], Tenant.prototype, "advantages", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: false, default: "+998901234567" }),
    __metadata("design:type", String)
], Tenant.prototype, "phone", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: false, default: "https://instagram.com/miniapp_shop" }),
    __metadata("design:type", String)
], Tenant.prototype, "instagram", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: false, default: "https://t.me/miniapp_shop" }),
    __metadata("design:type", String)
], Tenant.prototype, "telegram", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: false, default: "https://facebook.com/miniapp_shop" }),
    __metadata("design:type", String)
], Tenant.prototype, "facebook", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: false, default: "https://tiktok.com/@miniapp_shop" }),
    __metadata("design:type", String)
], Tenant.prototype, "tiktok", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: false, default: "https://youtube.com/@miniapp_shop" }),
    __metadata("design:type", String)
], Tenant.prototype, "youtube", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: false, default: null }),
    __metadata("design:type", String)
], Tenant.prototype, "address", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Number, required: false, default: null }),
    __metadata("design:type", Number)
], Tenant.prototype, "lat", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Number, required: false, default: null }),
    __metadata("design:type", Number)
], Tenant.prototype, "lng", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: false, default: 'light' }),
    __metadata("design:type", String)
], Tenant.prototype, "modes", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: false, default: '#0071e3' }),
    __metadata("design:type", String)
], Tenant.prototype, "lightHex", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: false, default: '#0a84ff' }),
    __metadata("design:type", String)
], Tenant.prototype, "darkHex", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: false, default: 'liquid' }),
    __metadata("design:type", String)
], Tenant.prototype, "navbars", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: false, default: 'classic' }),
    __metadata("design:type", String)
], Tenant.prototype, "cards", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: false, default: 'ribbon' }),
    __metadata("design:type", String)
], Tenant.prototype, "catalogs", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Boolean, default: false, index: true }),
    __metadata("design:type", Boolean)
], Tenant.prototype, "isDeleted", void 0);
exports.Tenant = Tenant = __decorate([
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
], Tenant);
exports.TenantSchema = mongoose_1.SchemaFactory.createForClass(Tenant);
//# sourceMappingURL=tenant.schema.js.map