import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument, Types } from 'mongoose';

export type BasketDocument = HydratedDocument<Basket>;

@Schema({ _id: false })
export class BasketItem {
  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true })
  productId: Types.ObjectId;

  @Prop({ type: mongoose.Schema.Types.ObjectId, required: false })
  variantId?: Types.ObjectId;

  @Prop({ required: true, type: Number, min: 1 })
  quantity: number;
}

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
export class Basket {
  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true })
  tenantId: Types.ObjectId;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true, unique: true, index: true })
  clientId: Types.ObjectId;

  @Prop({ type: [BasketItem], default: [] })
  items: BasketItem[];
}

export const BasketSchema = SchemaFactory.createForClass(Basket);
