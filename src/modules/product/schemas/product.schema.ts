import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, HydratedDocument, Types } from 'mongoose';

export type ProductDocument = HydratedDocument<Product>;

@Schema({
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: (doc, ret: any) => {
      ret.id = ret._id ? ret._id.toString() : '';
      delete ret.__v;
      delete ret.isDeleted;
      if (ret.variants && Array.isArray(ret.variants)) {
        ret.variants = ret.variants.map((v: any) => {
          if (!ret.hasVariantPricing) {
            v.price = ret.price;
            v.discount_price = ret.discount_price;
          } else {
            v.price = v.price ?? ret.price;
            v.discount_price = v.discount_price ?? ret.discount_price;
          }
          return v;
        });
      }
      return ret;
    },
  },
  toObject: { virtuals: true },
})
export class Product {
  @Prop({ type: Types.ObjectId, ref: 'Tenant', required: true, index: true })
  tenantId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Category', required: true, index: true })
  categoryId: Types.ObjectId;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'File' }], default: [] })
  imageIds?: Types.ObjectId[];

  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  price: number;

  @Prop({ type: Map, of: String, default: {} })
  attributes: Map<string, string>;

  @Prop({ required: false })
  text?: string;

  @Prop({
    type: [
      {
        key: { type: String, required: true },
        value: { type: String, required: true },
      },
    ],
    default: [],
  })
  characteristics?: { key: string; value: string }[];

  @Prop({
    type: [
      {
        name: { type: String, required: true },
        values: { type: [String], default: [] },
      },
    ],
    default: [],
  })
  options?: { name: string; values: string[] }[];

  @Prop({
    type: [
      {
        price: { type: Number, required: false },
        discount_price: { type: Number, required: false },
        cost_price: { type: Number, required: false },
        inStock: { type: Boolean, default: true },
        attributes: { type: Map, of: String, default: {} },
      },
    ],
    default: [],
  })
  variants?: {
    price?: number;
    discount_price?: number;
    cost_price?: number;
    inStock?: boolean;
    attributes: Map<string, string>;
  }[];

  @Prop({ type: Boolean, default: false })
  hasVariantPricing?: boolean;

  @Prop({ type: Boolean, default: true, index: true })
  inStock?: boolean;

  @Prop({ type: Boolean, default: false, index: true })
  isDeleted?: boolean;

  @Prop({ default: 0, index: true })
  viewsCount?: number;

  @Prop({ default: 0, index: true })
  rating?: number;

  @Prop({ default: 0, index: true })
  reviewsCount?: number;

  @Prop({ default: 0, index: true })
  discount_price?: number;

  @Prop({ default: 0 })
  cost_price?: number;
}

export const ProductSchema = SchemaFactory.createForClass(Product);

// Ensure compound index on tenantId and categoryId
ProductSchema.index({ tenantId: 1, categoryId: 1 });

// Ensure wildcard index on dynamic attributes for high-performance key-value matching
ProductSchema.index({ 'attributes.$**': 1 });

