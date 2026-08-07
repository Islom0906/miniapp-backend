
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type FileDocument = HydratedDocument<File>;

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
export class File {
    @Prop({required:true})
    url:string;

    @Prop({required:true})
    name:string;

    @Prop({required:true})
    storedName:string;

    @Prop({ type: Boolean, default: false, index: true })
    isDeleted?: boolean;
}

export const FileSchema = SchemaFactory.createForClass(File);
