import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, HydratedDocument, Types } from 'mongoose';

export type SearchStatisticDocument = HydratedDocument<SearchStatistic>;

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
export class SearchStatistic {
  @Prop({ type: Types.ObjectId, ref: 'Tenant', required: true, index: true })
  tenantId: Types.ObjectId;

  @Prop({ required: true, trim: true, lowercase: true, index: true })
  query: string;

  @Prop({ default: 1 })
  count: number;

  @Prop({ default: Date.now })
  lastSearchedAt: Date;

  @Prop({ default: true })
  isActive: boolean;
}

export const SearchStatisticSchema = SchemaFactory.createForClass(SearchStatistic);

// Compound index to ensure uniqueness of queries per tenant
SearchStatisticSchema.index({ tenantId: 1, query: 1 }, { unique: true });
