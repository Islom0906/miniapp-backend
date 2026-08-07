import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument, Types } from 'mongoose';
import { RoleUser } from './user.interface';

export type UserDocument = HydratedDocument<User>;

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
export class User {
  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', default: null })
  tenantId: Types.ObjectId;

  @Prop({ unique: true, required: true, lowercase: true, trim: true })
  email: string;

  @Prop({ unique: true, sparse: true, lowercase: true, trim: true })
  username?: string;

  @Prop({ required: true })
  password: string;

  @Prop({ default: null })
  fullName: string;

  @Prop({ type: String, enum: ['SUPER_ADMIN', 'TENANT_ADMIN'], default: 'TENANT_ADMIN' })
  role: RoleUser;

  @Prop({ default: true })
  isActive: boolean;

  // Additional fields
  @Prop({ default: null })
  phone: string;

  @Prop({ default: null })
  address: string;

  @Prop({ type: Boolean, default: false, index: true })
  isDeleted?: boolean;
}

export const UserSchema = SchemaFactory.createForClass(User);
