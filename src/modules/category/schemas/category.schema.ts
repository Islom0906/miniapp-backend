import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, HydratedDocument, Types } from 'mongoose';

export type CategoryDocument = HydratedDocument<Category>;

@Schema({ _id: false })
export class CategoryFilter {
  @Prop({ required: true })
  key: string;

  @Prop({ type: String, required: false, default: null })
  key_ru?: string;

  @Prop({ type: String, required: false, default: null })
  key_en?: string;

  @Prop({ type: [String], default: [] })
  values: string[];

  @Prop({ type: [String], default: [], required: false })
  values_ru?: string[];

  @Prop({ type: [String], default: [], required: false })
  values_en?: string[];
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
export class Category {
  @Prop({ type: Types.ObjectId, ref: 'Tenant', required: true, index: true })
  tenantId: Types.ObjectId;

  @Prop({ required: true })
  name: string;

  @Prop({ type: String, required: false, default: null })
  name_ru?: string;

  @Prop({ type: String, required: false, default: null })
  name_en?: string;

  @Prop({ type: [CategoryFilter], default: [] })
  filters: CategoryFilter[];

  @Prop({ type: Types.ObjectId, ref: 'File', required: false, default: null })
  image?: Types.ObjectId;

  @Prop({ type: Boolean, default: false, index: true })
  isDeleted?: boolean;
}

export const CategorySchema = SchemaFactory.createForClass(Category);

CategorySchema.index({ tenantId: 1, isDeleted: 1, createdAt: -1 });
CategorySchema.index({ image: 1 });
