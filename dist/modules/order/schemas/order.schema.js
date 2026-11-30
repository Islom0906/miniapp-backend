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
exports.OrderSchema = exports.Order = exports.OrderItem = exports.PaymentBreakdownSchema = exports.PaymentBreakdown = exports.DeliveryType = exports.OrderItemStatus = exports.OrderStatus = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
var OrderStatus;
(function (OrderStatus) {
    OrderStatus["NEW"] = "NEW";
    OrderStatus["CONFIRMED"] = "CONFIRMED";
    OrderStatus["SHIPPING"] = "SHIPPING";
    OrderStatus["DELIVERED"] = "DELIVERED";
    OrderStatus["COMPLETED"] = "COMPLETED";
    OrderStatus["CANCELLED"] = "CANCELLED";
})(OrderStatus || (exports.OrderStatus = OrderStatus = {}));
var OrderItemStatus;
(function (OrderItemStatus) {
    OrderItemStatus["PENDING"] = "PENDING";
    OrderItemStatus["CONFIRMED"] = "CONFIRMED";
    OrderItemStatus["CANCELLED"] = "CANCELLED";
})(OrderItemStatus || (exports.OrderItemStatus = OrderItemStatus = {}));
var DeliveryType;
(function (DeliveryType) {
    DeliveryType["DELIVERY"] = "DELIVERY";
    DeliveryType["PICKUP"] = "PICKUP";
})(DeliveryType || (exports.DeliveryType = DeliveryType = {}));
let PaymentBreakdown = class PaymentBreakdown {
};
exports.PaymentBreakdown = PaymentBreakdown;
__decorate([
    (0, mongoose_1.Prop)({ default: 0 }),
    __metadata("design:type", Number)
], PaymentBreakdown.prototype, "cash", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 0 }),
    __metadata("design:type", Number)
], PaymentBreakdown.prototype, "card", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 0 }),
    __metadata("design:type", Number)
], PaymentBreakdown.prototype, "qr", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 0 }),
    __metadata("design:type", Number)
], PaymentBreakdown.prototype, "change", void 0);
exports.PaymentBreakdown = PaymentBreakdown = __decorate([
    (0, mongoose_1.Schema)({ _id: false })
], PaymentBreakdown);
exports.PaymentBreakdownSchema = mongoose_1.SchemaFactory.createForClass(PaymentBreakdown);
let OrderItem = class OrderItem {
};
exports.OrderItem = OrderItem;
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'Product', required: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], OrderItem.prototype, "productId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, required: false }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], OrderItem.prototype, "variantId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Map, of: String, required: false }),
    __metadata("design:type", Map)
], OrderItem.prototype, "variantAttributes", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", Number)
], OrderItem.prototype, "quantity", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", Number)
], OrderItem.prototype, "price", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Number, required: false, default: 0 }),
    __metadata("design:type", Number)
], OrderItem.prototype, "cost_price", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, enum: ['percentage', 'amount'], required: false }),
    __metadata("design:type", String)
], OrderItem.prototype, "discountType", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Number, required: false, default: 0 }),
    __metadata("design:type", Number)
], OrderItem.prototype, "discountValue", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Number, required: false, default: 0 }),
    __metadata("design:type", Number)
], OrderItem.prototype, "discountAmount", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, enum: OrderItemStatus, default: OrderItemStatus.PENDING }),
    __metadata("design:type", String)
], OrderItem.prototype, "status", void 0);
exports.OrderItem = OrderItem = __decorate([
    (0, mongoose_1.Schema)({ _id: false })
], OrderItem);
let Order = class Order {
};
exports.Order = Order;
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'Tenant', required: true, index: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Order.prototype, "tenantId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'Client', required: false, default: null, index: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Order.prototype, "clientId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, enum: ['online', 'pos'], default: 'online', index: true }),
    __metadata("design:type", String)
], Order.prototype, "channel", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'PosRegister', required: false, default: null }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Order.prototype, "registerId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'PosShift', required: false, default: null, index: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Order.prototype, "posShiftId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'User', required: false, default: null, index: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Order.prototype, "cashierId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: false, default: null, index: true }),
    __metadata("design:type", String)
], Order.prototype, "receiptNumber", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, enum: ['CASH', 'CARD', 'QR', 'SPLIT'], default: 'CASH' }),
    __metadata("design:type", String)
], Order.prototype, "paymentMethod", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: exports.PaymentBreakdownSchema, default: () => ({}) }),
    __metadata("design:type", PaymentBreakdown)
], Order.prototype, "paymentBreakdown", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, enum: ['percentage', 'amount'], required: false }),
    __metadata("design:type", String)
], Order.prototype, "cartDiscountType", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Number, default: 0 }),
    __metadata("design:type", Number)
], Order.prototype, "cartDiscountValue", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Number, default: 0 }),
    __metadata("design:type", Number)
], Order.prototype, "cartDiscountAmount", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Number, default: 0 }),
    __metadata("design:type", Number)
], Order.prototype, "totalDiscount", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [OrderItem], required: true }),
    __metadata("design:type", Array)
], Order.prototype, "items", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", Number)
], Order.prototype, "totalPrice", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, enum: OrderStatus, default: OrderStatus.NEW }),
    __metadata("design:type", String)
], Order.prototype, "status", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: false }),
    __metadata("design:type", String)
], Order.prototype, "deliveryLink", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: false }),
    __metadata("design:type", String)
], Order.prototype, "address", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Number, required: false }),
    __metadata("design:type", Number)
], Order.prototype, "lat", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Number, required: false }),
    __metadata("design:type", Number)
], Order.prototype, "lng", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, enum: DeliveryType, default: DeliveryType.DELIVERY }),
    __metadata("design:type", String)
], Order.prototype, "deliveryType", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: false }),
    __metadata("design:type", String)
], Order.prototype, "comment", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, type: Number }),
    __metadata("design:type", Number)
], Order.prototype, "orderId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Boolean, default: false, index: true }),
    __metadata("design:type", Boolean)
], Order.prototype, "isDeleted", void 0);
exports.Order = Order = __decorate([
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
], Order);
exports.OrderSchema = mongoose_1.SchemaFactory.createForClass(Order);
exports.OrderSchema.index({ tenantId: 1, orderId: 1 }, { unique: true });
exports.OrderSchema.index({ tenantId: 1, isDeleted: 1, createdAt: -1 });
exports.OrderSchema.index({ tenantId: 1, isDeleted: 1, status: 1, createdAt: -1 });
exports.OrderSchema.index({ tenantId: 1, channel: 1, createdAt: -1 });
exports.OrderSchema.index({ tenantId: 1, posShiftId: 1 });
exports.OrderSchema.index({ tenantId: 1, receiptNumber: 1 });
exports.OrderSchema.index({ clientId: 1, isDeleted: 1, createdAt: -1 });
exports.OrderSchema.index({ 'items.productId': 1 });
//# sourceMappingURL=order.schema.js.map