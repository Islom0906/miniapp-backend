import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, HydratedDocument, Types } from 'mongoose';

export type OrderDocument = HydratedDocument<Order>;

export enum OrderStatus {
  NEW = 'NEW',
  CONFIRMED = 'CONFIRMED',
  SHIPPING = 'SHIPPING',
  DELIVERED = 'DELIVERED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum OrderItemStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  CANCELLED = 'CANCELLED',
}

export enum DeliveryType {
  DELIVERY = 'DELIVERY',
  PICKUP = 'PICKUP',
}

@Schema({ _id: false })
export class PaymentBreakdown {
  @Prop({ default: 0 })
  cash: number;

  @Prop({ default: 0 })
  card: number;

  @Prop({ default: 0 })
  qr: number;

  @Prop({ default: 0 })
  change: number;
}
export const PaymentBreakdownSchema = SchemaFactory.createForClass(PaymentBreakdown);

@Schema({ _id: false })
export class OrderItem {
  @Prop({ type: Types.ObjectId, ref: 'Product', required: true })
  productId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, required: false })
  variantId?: Types.ObjectId;

  @Prop({ type: Map, of: String, required: false })
  variantAttributes?: Map<string, string>;

  @Prop({ required: true })
  quantity: number;

  @Prop({ required: true })
  price: number;

  @Prop({ type: Number, required: false, default: 0 })
  cost_price?: number;

  @Prop({ type: String, enum: ['percentage', 'amount'], required: false })
  discountType?: 'percentage' | 'amount';

  @Prop({ type: Number, required: false, default: 0 })
  discountValue?: number;

  @Prop({ type: Number, required: false, default: 0 })
  discountAmount?: number;

  @Prop({ type: String, enum: OrderItemStatus, default: OrderItemStatus.PENDING })
  status: OrderItemStatus;
}

@Schema({
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: (doc, ret: any) => {
      ret.id = ret._id ? ret._id.toString() : '';
      delete ret.__v;
      delete ret.isDeleted;
      return ret;
    },
  },
  toObject: { virtuals: true },
})
export class Order {
  @Prop({ type: Types.ObjectId, ref: 'Tenant', required: true, index: true })
  tenantId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Client', required: false, default: null, index: true })
  clientId?: Types.ObjectId;

  @Prop({ type: String, enum: ['online', 'pos'], default: 'online', index: true })
  channel: 'online' | 'pos';

  @Prop({ type: Types.ObjectId, ref: 'PosRegister', required: false, default: null })
  registerId?: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'PosShift', required: false, default: null, index: true })
  posShiftId?: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: false, default: null, index: true })
  cashierId?: Types.ObjectId;

  @Prop({ type: String, required: false, default: null, index: true })
  receiptNumber?: string;

  @Prop({ type: String, enum: ['CASH', 'CARD', 'QR', 'SPLIT'], default: 'CASH' })
  paymentMethod?: string;

  @Prop({ type: PaymentBreakdownSchema, default: () => ({}) })
  paymentBreakdown?: PaymentBreakdown;

  @Prop({ type: String, enum: ['percentage', 'amount'], required: false })
  cartDiscountType?: 'percentage' | 'amount';

  @Prop({ type: Number, default: 0 })
  cartDiscountValue?: number;

  @Prop({ type: Number, default: 0 })
  cartDiscountAmount?: number;

  @Prop({ type: Number, default: 0 })
  totalDiscount: number;

  @Prop({ type: [OrderItem], required: true })
  items: OrderItem[];

  @Prop({ required: true })
  totalPrice: number;

  @Prop({ type: String, enum: OrderStatus, default: OrderStatus.NEW })
  status: OrderStatus;

  @Prop({ type: String, required: false })
  deliveryLink?: string;

  @Prop({ type: String, required: false })
  address?: string;

  @Prop({ type: Number, required: false })
  lat?: number;

  @Prop({ type: Number, required: false })
  lng?: number;

  @Prop({ type: String, enum: DeliveryType, default: DeliveryType.DELIVERY })
  deliveryType: DeliveryType;

  @Prop({ type: String, required: false })
  comment?: string;

  @Prop({ required: true, type: Number })
  orderId: number;

  @Prop({ type: Boolean, default: false, index: true })
  isDeleted?: boolean;
}

export const OrderSchema = SchemaFactory.createForClass(Order);

OrderSchema.index({ tenantId: 1, orderId: 1 }, { unique: true });
OrderSchema.index({ tenantId: 1, isDeleted: 1, createdAt: -1 });
OrderSchema.index({ tenantId: 1, isDeleted: 1, status: 1, createdAt: -1 });
OrderSchema.index({ tenantId: 1, channel: 1, createdAt: -1 });
OrderSchema.index({ tenantId: 1, posShiftId: 1 });
OrderSchema.index({ tenantId: 1, receiptNumber: 1 });
OrderSchema.index({ clientId: 1, isDeleted: 1, createdAt: -1 });
OrderSchema.index({ 'items.productId': 1 });

