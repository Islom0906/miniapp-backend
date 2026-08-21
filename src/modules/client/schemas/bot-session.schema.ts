import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument, Types } from 'mongoose';

export type BotSessionDocument = HydratedDocument<BotSession>;

@Schema({
  timestamps: true,
})
export class BotSession {
  @Prop({ type: Number, required: true, index: true })
  telegramId: number;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true })
  tenantId: Types.ObjectId;

  @Prop({ type: String, required: true, default: 'WAITING_RESET_CONTACT' })
  status: string;

  @Prop({ type: Date, required: true, default: () => new Date(Date.now() + 5 * 60 * 1000), index: { expires: 0 } })
  expiresAt: Date;
}

export const BotSessionSchema = SchemaFactory.createForClass(BotSession);
