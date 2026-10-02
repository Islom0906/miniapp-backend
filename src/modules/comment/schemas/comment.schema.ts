import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type CommentDocument = HydratedDocument<Comment>;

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
export class Comment {
  @Prop({ type: Types.ObjectId, ref: 'Tenant', required: true, index: true })
  tenantId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Product', required: true, index: true })
  productId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Client', required: true, index: true })
  clientId: Types.ObjectId;

  @Prop({ required: true })
  text: string;

  @Prop({ required: true, min: 1, max: 5 })
  rating: number;

  @Prop({ type: Boolean, default: true, index: true })
  isApproved?: boolean;

  @Prop({ type: Boolean, default: false, index: true })
  isVerifiedBuyer?: boolean;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'File' }], default: [] })
  imageIds?: Types.ObjectId[];
}

export const CommentSchema = SchemaFactory.createForClass(Comment);

CommentSchema.index({ productId: 1, isApproved: 1, isVerifiedBuyer: 1, createdAt: -1 });
CommentSchema.index({ tenantId: 1, productId: 1, isApproved: 1, createdAt: -1 });
CommentSchema.index({ tenantId: 1, createdAt: -1 });
CommentSchema.index({ imageIds: 1 });

