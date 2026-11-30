import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument, Types } from 'mongoose';

export type PosRefundDocument = HydratedDocument<PosRefund>;

@Schema({ _id: false })
export class PosRefundItem {
  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true })
  productId: Types.ObjectId;

  @Prop({ type: mongoose.Schema.Types.ObjectId, required: false })
  variantId?: Types.ObjectId;

  @Prop({ type: Number, required: true })
  quantity: number;

  @Prop({ type: Number, required: true })
  price: number;

  @Prop({ type: Number, required: true })
  refundAmount: number;
}
export const PosRefundItemSchema = SchemaFactory.createForClass(PosRefundItem);

@Schema({
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: (doc, ret: any) => {
      ret.id = ret._id ? ret._id.toString() : '';
      delete ret.__v;
      return ret;
    },
  },
  toObject: { virtuals: true },
})
export class PosRefund {
  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true })
  tenantId: Types.ObjectId;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, index: true })
  orderId: Types.ObjectId;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'PosRegister', required: true })
  registerId: Types.ObjectId;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'PosShift', required: true, index: true })
  posShiftId: Types.ObjectId;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true })
  cashierId: Types.ObjectId;

  @Prop({ type: [PosRefundItemSchema], required: true })
  items: PosRefundItem[];

  @Prop({ required: true })
  totalRefundAmount: number;

  @Prop({ type: String, enum: ['CASH', 'CARD', 'QR'], required: true })
  refundPaymentMethod: 'CASH' | 'CARD' | 'QR';

  @Prop({ type: String, default: 'Mijoz talabi bilan qaytarildi' })
  reason: string;
}

export const PosRefundSchema = SchemaFactory.createForClass(PosRefund);
PosRefundSchema.index({ tenantId: 1, orderId: 1 });
PosRefundSchema.index({ tenantId: 1, posShiftId: 1 });
