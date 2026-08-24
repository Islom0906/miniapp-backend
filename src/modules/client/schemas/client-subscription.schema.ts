import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument, Types } from 'mongoose';

export type ClientSubscriptionDocument = HydratedDocument<ClientSubscription>;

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
export class ClientSubscription {
  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true })
  tenantId: Types.ObjectId;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true, index: true })
  clientId: Types.ObjectId;

  @Prop({ type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Category' }], default: [] })
  categories: Types.ObjectId[];

  @Prop({ type: Number, required: false })
  minPrice?: number;

  @Prop({ type: Number, required: false })
  maxPrice?: number;

  @Prop({ type: Map, of: [String], default: {} })
  attributes: Map<string, string[]>;

  @Prop({ type: Boolean, default: true })
  isActive: boolean;
}

export const ClientSubscriptionSchema = SchemaFactory.createForClass(ClientSubscription);

ClientSubscriptionSchema.index({ tenantId: 1, clientId: 1 });
ClientSubscriptionSchema.index({ tenantId: 1, isActive: 1 });
