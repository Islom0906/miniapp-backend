import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument, Types } from 'mongoose';

export type PosRegisterDocument = HydratedDocument<PosRegister>;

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
export class PosRegister {
  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true })
  tenantId: Types.ObjectId;

  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, trim: true })
  code: string;

  @Prop({ type: Boolean, default: true })
  isActive: boolean;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'PosShift', default: null })
  currentShiftId?: Types.ObjectId;
}

export const PosRegisterSchema = SchemaFactory.createForClass(PosRegister);
PosRegisterSchema.index({ tenantId: 1, code: 1 }, { unique: true });
