import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument, Types } from 'mongoose';

export type ClientDocument = HydratedDocument<Client>;

@Schema({
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: (doc, ret: any) => {
      ret.id = ret._id ? ret._id.toString() : '';
      delete ret.password; // Salf-protection: do not return password
      delete ret.__v;
      return ret;
    },
  },
  toObject: { virtuals: true },
})
export class Client {
  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true })
  tenantId: Types.ObjectId;

  @Prop({ required: false, type: Number, index: true })
  telegramId?: number;

  @Prop({ required: false, default: null, trim: true })
  phone?: string;

  @Prop({ required: false, default: null })
  password?: string;

  @Prop({ required: false, default: null })
  fullName?: string;

  @Prop({ required: false, default: null })
  address?: string;

  @Prop({ type: Number, required: false, default: null })
  lat?: number;

  @Prop({ type: Number, required: false, default: null })
  lng?: number;

  @Prop({ type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }], default: [] })
  favorites: Types.ObjectId[];

  @Prop({ type: Number, default: 0 })
  ordersCount: number;

  @Prop({ type: Number, default: 0 })
  totalSpent: number;

  @Prop({ type: Boolean, default: false, index: true })
  isActive?: boolean;

  @Prop({ type: Boolean, default: false, index: true })
  isBlocked?: boolean;

  @Prop({ required: false, default: null })
  resetPasswordOtp?: string;

  @Prop({ required: false, default: null, type: Date })
  resetPasswordOtpExpires?: Date;
}

export const ClientSchema = SchemaFactory.createForClass(Client);

// Compound index for finding client by telegramId inside a store
ClientSchema.index({ tenantId: 1, telegramId: 1 }, { unique: true, sparse: true });
// Compound index for finding client by phone inside a store (where phone is not null)
ClientSchema.index({ tenantId: 1, phone: 1 }, { unique: true, sparse: true });
// Compound index for admin client lists
ClientSchema.index({ tenantId: 1, isActive: 1, isBlocked: 1, createdAt: -1 });
ClientSchema.index({ favorites: 1 });

