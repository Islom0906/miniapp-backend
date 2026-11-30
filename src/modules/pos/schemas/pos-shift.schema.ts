import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument, Types } from 'mongoose';

export type PosShiftStatus = 'OPEN' | 'CLOSED';
export type PosShiftDocument = HydratedDocument<PosShift>;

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
export class PosShift {
  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true })
  tenantId: Types.ObjectId;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'PosRegister', required: true, index: true })
  registerId: Types.ObjectId;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true })
  cashierId: Types.ObjectId;

  @Prop({ required: true })
  shiftNumber: number;

  @Prop({ required: true, default: Date.now })
  openedAt: Date;

  @Prop({ type: Date, default: null })
  closedAt?: Date;

  @Prop({ type: String, enum: ['OPEN', 'CLOSED'], default: 'OPEN', index: true })
  status: PosShiftStatus;

  // Moliyaviy ko'rsatkichlar
  @Prop({ required: true, default: 0 })
  openingCash: number;

  @Prop({ default: 0 })
  cashSales: number;

  @Prop({ default: 0 })
  cardSales: number;

  @Prop({ default: 0 })
  qrSales: number;

  @Prop({ default: 0 })
  totalSales: number;

  @Prop({ default: 0 })
  totalDiscounts: number;

  @Prop({ default: 0 })
  salesCount: number;

  @Prop({ default: 0 })
  refundsAmount: number;

  @Prop({ default: 0 })
  cashRefunds: number;

  @Prop({ default: 0 })
  expectedCash: number;

  @Prop({ type: Number, default: null })
  actualCash?: number;

  @Prop({ type: Number, default: 0 })
  discrepancy: number;

  @Prop({ type: String, default: null })
  notes?: string;
}

export const PosShiftSchema = SchemaFactory.createForClass(PosShift);
PosShiftSchema.index({ tenantId: 1, registerId: 1, status: 1 });
PosShiftSchema.index({ tenantId: 1, shiftNumber: 1 });
