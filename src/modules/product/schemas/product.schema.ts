import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, HydratedDocument, Types } from 'mongoose';

export type ProductDocument = HydratedDocument<Product>;

@Schema({
  toJSON: {
    virtuals: true,
    transform: (doc, ret: any) => {
      ret.id = ret._id ? ret._id.toString() : '';
      return ret;
    },
  },
  toObject: { virtuals: true },
})
export class ProductVariant {
  @Prop({ type: Number, required: false })
  price?: number;

  @Prop({ type: Number, required: false })
  discount_price?: number;

  @Prop({ type: Number, required: false })
  cost_price?: number;

  @Prop({ type: Boolean, default: true })
  inStock?: boolean;

  @Prop({ type: Map, of: String, default: {} })
  attributes: Map<string, string>;
}
export const ProductVariantSchema = SchemaFactory.createForClass(ProductVariant);

@Schema({
  toJSON: {
    virtuals: true,
    transform: (doc, ret: any) => {
      ret.id = ret._id ? ret._id.toString() : '';
      return ret;
    },
  },
  toObject: { virtuals: true },
})
export class ProductOption {
  @Prop({ required: true })
  name: string;

  @Prop({ type: [String], default: [] })
  values: string[];
}
export const ProductOptionSchema = SchemaFactory.createForClass(ProductOption);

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

  @Prop({ type: [ProductOptionSchema], default: [] })
  options?: ProductOption[];

  @Prop({ type: [ProductVariantSchema], default: [] })
  variants?: ProductVariant[];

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

// Ensure compound indexes for tenant-isolated high performance read queries
ProductSchema.index({ tenantId: 1, isDeleted: 1, createdAt: -1 });
ProductSchema.index({ tenantId: 1, isDeleted: 1, categoryId: 1, inStock: 1, price: 1 });
ProductSchema.index({ tenantId: 1, isDeleted: 1, title: 1 });
ProductSchema.index({ tenantId: 1, categoryId: 1 });
ProductSchema.index({ imageIds: 1 });

// Ensure wildcard index on dynamic attributes for high-performance key-value matching
ProductSchema.index({ 'attributes.$**': 1 });

