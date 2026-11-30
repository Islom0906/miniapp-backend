import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument, Types } from 'mongoose';

@Schema({ _id: false })
export class Advantage {
  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'File', required: false, default: null })
  icon?: Types.ObjectId;

  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  text: string;
}

export const AdvantageSchema = SchemaFactory.createForClass(Advantage);

@Schema({ _id: false })
export class PosSettings {
  @Prop({ type: String, default: "Do'konimizga xush kelibsiz!" })
  receiptHeader: string;

  @Prop({ type: String, default: "Xaridingiz uchun rahmat! Qaytarish 14 kun ichida." })
  receiptFooter: string;

  @Prop({ type: Number, enum: [58, 80], default: 58 })
  receiptPaperWidth: 58 | 80;

  @Prop({
    type: [String],
    enum: ['CASH', 'CARD', 'QR', 'SPLIT'],
    default: ['CASH', 'CARD', 'QR', 'SPLIT'],
  })
  allowedPaymentMethods: string[];

  @Prop({ type: Boolean, default: true })
  enableBarcodeScanner: boolean;

  @Prop({ type: Boolean, default: true })
  enableAutoPrintReceipt: boolean;
}

export const PosSettingsSchema = SchemaFactory.createForClass(PosSettings);

export type TenantDocument = HydratedDocument<Tenant>;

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
export class Tenant {
  @Prop({ required: true })
  name: string;

  @Prop({ type: String, enum: ['pos_only', 'online_only', 'hybrid'], default: 'hybrid', index: true })
  salesChannelMode: 'pos_only' | 'online_only' | 'hybrid';

  @Prop({ type: PosSettingsSchema, default: () => ({}) })
  posSettings?: PosSettings;

  @Prop({ type: String, enum: ['USD', 'UZS'], default: 'UZS' })
  currency: 'USD' | 'UZS';

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'File', required: false, default: null })
  logo?: Types.ObjectId;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true })
  ownerId: Types.ObjectId;

  @Prop({ required: false, default: null })
  botToken?: string;

  @Prop({ required: false, default: null })
  botUsername: string;

  @Prop({ type: String, enum: ['ACTIVE', 'PAUSED', 'EXPIRED'], default: 'ACTIVE' })
  subscriptionStatus: 'ACTIVE' | 'PAUSED' | 'EXPIRED';

  @Prop({ required: false })
  ownerName: string;

  @Prop({ type: Number })
  ownerChatId?: number;

  @Prop({ type: Number, required: false, default: null })
  telegramGroupId?: number;

  @Prop({ type: String, required: false, default: null })
  telegramGroupTitle?: string;

  @Prop({ required: false, default: "Bizning do'konimizga xush kelibsiz! Biz mijozlarimizga eng yaxshi xizmatlarni taqdim etamiz." })
  about?: string;

  @Prop({
    type: [AdvantageSchema],
    default: [
      {
        icon: null,
        title: "Tezkor yetkazib berish",
        text: "Buyurtmangizni tez fursatlarda manzilingizga yetkazib beramiz."
      },
      {
        icon: null,
        title: "Hamyonbop narxlar",
        text: "Bizda sifatli mahsulotlar hamisha hamyonbop narxda."
      },
      {
        icon: null,
        title: "Sifat kafolati",
        text: "Har bir sotilgan mahsulotimiz sifatiga to'liq kafolat beramiz."
      }
    ]
  })
  advantages?: Advantage[];

  @Prop({ required: false, default: "+998901234567" })
  phone?: string;

  @Prop({ required: false, default: "https://instagram.com/miniapp_shop" })
  instagram?: string;

  @Prop({ required: false, default: "https://t.me/miniapp_shop" })
  telegram?: string;

  @Prop({ required: false, default: "https://facebook.com/miniapp_shop" })
  facebook?: string;

  @Prop({ required: false, default: "https://tiktok.com/@miniapp_shop" })
  tiktok?: string;

  @Prop({ required: false, default: "https://youtube.com/@miniapp_shop" })
  youtube?: string;

  @Prop({ required: false, default: null })
  address?: string;

  @Prop({ type: Number, required: false, default: null })
  lat?: number;

  @Prop({ type: Number, required: false, default: null })
  lng?: number;

  @Prop({ type: String, required: false, default: 'light' })
  modes?: string;

  @Prop({ type: String, required: false, default: '#0071e3' })
  lightHex?: string;

  @Prop({ type: String, required: false, default: '#0a84ff' })
  darkHex?: string;

  @Prop({ type: String, required: false, default: 'liquid' })
  navbars?: string;

  @Prop({ type: String, required: false, default: 'classic' })
  cards?: string;

  @Prop({ type: String, required: false, default: 'ribbon' })
  catalogs?: string;

  @Prop({ type: Boolean, default: false, index: true })
  isDeleted?: boolean;

  createdAt?: Date;
  updatedAt?: Date;
}

export const TenantSchema = SchemaFactory.createForClass(Tenant);
