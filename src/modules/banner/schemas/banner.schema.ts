import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';

export type BannerDocument = HydratedDocument<Banner>;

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
export class Banner {
  @ApiProperty({
    description: 'ID of the tenant (store)',
    type: String,
  })
  @Prop({ type: Types.ObjectId, ref: 'Tenant', required: true, index: true })
  tenantId: Types.ObjectId;

  @ApiProperty({
    description: 'ID of the uploaded banner image',
    type: String,
  })
  @Prop({ type: Types.ObjectId, ref: 'File', required: true })
  imageId: Types.ObjectId;

  @ApiProperty({
    description: 'Type of link - product or category',
    enum: ['product', 'category'],
  })
  @Prop({
    type: String,
    enum: ['product', 'category'],
    required: true,
  })
  linkType: 'product' | 'category';

  @ApiProperty({
    description: 'ID of the linked product or category',
    type: String,
  })
  @Prop({ type: Types.ObjectId, required: true })
  linkId: Types.ObjectId;

  @ApiProperty({
    description: 'Banner title (optional)',
    required: false,
  })
  @Prop({ type: String })
  title?: string;

  @ApiProperty({
    description: 'Banner title in Russian (optional)',
    required: false,
  })
  @Prop({ type: String, required: false, default: null })
  title_ru?: string;

  @ApiProperty({
    description: 'Banner title in English (optional)',
    required: false,
  })
  @Prop({ type: String, required: false, default: null })
  title_en?: string;

  @ApiProperty({
    description: 'Banner description (optional)',
    required: false,
  })
  @Prop({ type: String })
  description?: string;

  @ApiProperty({
    description: 'Banner description in Russian (optional)',
    required: false,
  })
  @Prop({ type: String, required: false, default: null })
  description_ru?: string;

  @ApiProperty({
    description: 'Banner description in English (optional)',
    required: false,
  })
  @Prop({ type: String, required: false, default: null })
  description_en?: string;

  @ApiProperty({
    description: 'Whether the banner is active',
    default: true,
  })
  @Prop({ type: Boolean, default: true })
  isActive: boolean;

  @ApiProperty({
    description: 'Display order (lower numbers appear first)',
    default: 0,
  })
  @Prop({ type: Number, default: 0 })
  displayOrder: number;

  @Prop({ type: Boolean, default: false, index: true })
  isDeleted?: boolean;

  @ApiProperty({ description: 'Creation timestamp' })
  createdAt: Date;

  @ApiProperty({ description: 'Last update timestamp' })
  updatedAt: Date;
}

export const BannerSchema = SchemaFactory.createForClass(Banner);

// Compound indexes for efficient querying
BannerSchema.index({ tenantId: 1, isActive: 1, displayOrder: 1 });
BannerSchema.index({ tenantId: 1, isDeleted: 1, isActive: 1, displayOrder: 1 });
BannerSchema.index({ tenantId: 1, linkType: 1, linkId: 1 });
BannerSchema.index({ imageId: 1 });

