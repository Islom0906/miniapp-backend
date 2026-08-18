import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument, Types } from 'mongoose';

export type CurrencyRateDocument = HydratedDocument<CurrencyRate>;

@Schema({ timestamps: { createdAt: true, updatedAt: false } })
export class CurrencyRate {
  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true })
  tenantId: Types.ObjectId;

  @Prop({ required: true, type: Number })
  rate: number;

  createdAt?: Date;
}

export const CurrencyRateSchema = SchemaFactory.createForClass(CurrencyRate);
CurrencyRateSchema.index({ tenantId: 1, createdAt: -1 });
