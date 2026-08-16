import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';

export type PartnerDocument = HydratedDocument<Partner>;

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
export class Partner {
  @ApiProperty({ description: 'ID of the tenant (store)' })
  @Prop({ type: Types.ObjectId, ref: 'Tenant', required: true, index: true })
  tenantId: Types.ObjectId;

  @ApiProperty({ description: 'ID of the partner image' })
  @Prop({ type: Types.ObjectId, ref: 'File', required: true })
  image: Types.ObjectId;

  @ApiProperty({ description: 'Name/Title of the partner', required: false })
  @Prop({ type: String, required: false })
  name?: string;

  @ApiProperty({ description: 'External link of the partner', required: false })
  @Prop({ type: String, required: false })
  link?: string;

  @Prop({ type: Boolean, default: false, index: true })
  isDeleted?: boolean;

  createdAt: Date;
  updatedAt: Date;
}

export const PartnerSchema = SchemaFactory.createForClass(Partner);

// Indexes
PartnerSchema.index({ tenantId: 1, isDeleted: 1 });
