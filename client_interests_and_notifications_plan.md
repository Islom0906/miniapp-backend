# Yangilangan Reja: Mijoz Tanlagan Filtrlar Asosida Telegram Bot orqali Bildirishnomalar Yuborish

Ushbu reja oldingi ballar tizimidan voz kechib, mijozlarga o'zlariga qiziqarli bo'lgan mahsulot parametrlarini (kategoriya, narx oralig'i, atributlar) filtrlar orqali tanlash va shu parametrlarga mos keluvchi yangi mahsulot qo'shilganda yoki chegirmalar e'lon qilinganda Telegram botdan xabar yuborish tizimini joriy etishga qaratilgan.

---

## 1. Tizim Arxitekturasi va Ma'lumotlar Modeli

Mijoz o'zi xohlagan bildirishnoma sozlamalarini (filtrlarini) saqlash uchun yangi `ClientSubscription` modelini yaratamiz.

### Yangi Schema: `ClientSubscription`
Fayl yo'li: `[NEW] src/modules/client/schemas/client-subscription.schema.ts`

```typescript
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument, Types } from 'mongoose';

export type ClientSubscriptionDocument = HydratedDocument<ClientSubscription>;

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
export class ClientSubscription {
  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true })
  tenantId: Types.ObjectId;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true, index: true })
  clientId: Types.ObjectId;

  @Prop({ type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Category' }], default: [] })
  categories: Types.ObjectId[]; // Qiziqqan kategoriyalari

  @Prop({ type: Number, required: false })
  minPrice?: number; // Minimal narx chegarasi

  @Prop({ type: Number, required: false })
  maxPrice?: number; // Maksimal narx chegarasi

  @Prop({ type: Map, of: [String], default: {} })
  attributes: Map<string, string[]>; // Atributlar bo'yicha filtr (masalan: { "color": ["Red", "Blue"], "size": ["L"] })

  @Prop({ type: Boolean, default: true })
  isActive: boolean;
}

export const ClientSubscriptionSchema = SchemaFactory.createForClass(ClientSubscription);

ClientSubscriptionSchema.index({ tenantId: 1, clientId: 1 });
```

---

## 2. Mijoz Obunalarini Boshqarish (Subscriptions API)

Mijoz storefront mini ilovasida o'z filtrlarini sozlay olishi uchun yangi controller va service metodlarini yaratamiz.

### Yangi Controller: `ClientSubscriptionController`
Fayl yo'li: `[NEW] src/modules/client/client-subscription.controller.ts`

Metodlar:
- `GET /v1/store/subscriptions` - Tizimga kirgan mijozning faol filtrlari va sozlamalarini olish (`ClientJwtAuthGuard` ostida).
- `POST /v1/store/subscriptions` - Mijoz filtr sozlamalarini yaratish yoki yangilash.
- `DELETE /v1/store/subscriptions` - Mijoz obunalarini o'chirish yoki o'chirish (`isActive = false`).

---

## 3. Mahsulotlarni Filtrga Mosligini Tekshirish (Matching Engine)

Yangi mahsulot qo'shilganda yoki o'zgartirilganda biz mahsulotning filtrga mosligini tekshiruvchi yordamchi funksiya (`matchProductToSubscription`) yaratamiz:

```typescript
function matchProductToSubscription(product: any, subscription: ClientSubscriptionDocument): boolean {
  // 1. Kategoriya tekshiruvi
  if (subscription.categories && subscription.categories.length > 0) {
    const hasCategory = subscription.categories.some(catId => catId.toString() === product.categoryId.toString());
    if (!hasCategory) return false;
  }

  // 2. Narx tekshiruvi (agar discount_price bo'lsa, chegirma narxi tekshiriladi, bo'lmasa asosiy narx)
  const activePrice = product.discount_price > 0 ? product.discount_price : product.price;
  if (subscription.minPrice !== undefined && activePrice < subscription.minPrice) return false;
  if (subscription.maxPrice !== undefined && activePrice > subscription.maxPrice) return false;

  // 3. Atributlar tekshiruvi
  if (subscription.attributes && subscription.attributes.size > 0) {
    for (const [key, allowedValues] of subscription.attributes.entries()) {
      const productValue = product.attributes?.get(key);
      if (!productValue || !allowedValues.includes(productValue)) {
        return false;
      }
    }
  }

  return true;
}
```

---

## 4. Telegram Bot Bildirishnomalari (Notification Triggers)

### A. Yangi mahsulot qo'shilganda (`ProductService.create`):
1. Yangi mahsulot muvaffaqiyatli saqlanadi.
2. Tizimdagi shu `tenantId` bo'yicha barcha faol `ClientSubscription` obunalari yuklanadi.
3. Obunalaga mos keluvchi mijozlar ro'yxati shakllantiriladi (yuqoridagi matching helper orqali).
4. Botga bog'langan (`telegramId` va `isActive: true` bo'lgan) mijozlarga xabar yuboriladi:
   * **Sarlavha:** `🔔 Yangi mahsulot! Tanlagan filtrlaringizga mos yangi mahsulot qo'shildi:`
   * **Nomi:** *Product Title*
   * **Narxi:** *Product Price UZS*
   * **Tugma:** Mini ilovada mahsulotni ochish havolasi.

### B. Chegirma berilganda (`ProductService.update`):
1. Mahsulot yangilanganda `discount_price` avvalgidan pasayganligi aniqlanadi.
2. Tizimdagi shu `tenantId` bo'yicha barcha faol `ClientSubscription` obunalari yuklanadi.
3. Obuna filtrlari (kategoriya, narx oralig'i, va h.k.) o'zgargan mahsulot atributlariga mos keladigan mijozlar aniqlanadi.
4. Mos kelgan mijozlarga xabar yuboriladi:
   * **Sarlavha:** `🔥 Chegirma! Siz qiziqqan filtrlardagi mahsulot arzonlashdi!`
   * **Nomi:** *Product Title*
   * **Eski narxi:** ~*Old Price* UZS~
   * **Chegirma narxi:** *Discount Price* UZS
   * **Tugma:** Mini ilovada ochish.

---

## Verification Plan

### 1. Avtomatlashtirilgan Testlar
- `client-subscription.service.spec.ts`: Obunalarni yaratish, yangilash va mahsulot parametrlarining filtrlarga mos kelishini (matching) tekshiruvchi testlar.

### 2. Manual Tekshirish
- **Qadam 1:** Mini ilova orqali mijoz profilingizdan bildirishnoma filtrini sozlang (masalan, Kategoriya: "Kiyim-kechak", Maksimal narx: 200,000 UZS).
- **Qadam 2:** Admin panel orqali boshqa kategoriyaga yoki belgilangan narxdan qimmatroq yangi mahsulot qo'shing -> Botdan xabar kelmasligi kerak.
- **Qadam 3:** Belgilangan filtrga 100% tushadigan (masalan, Kategoriya: "Kiyim-kechak", Narxi: 150,000 UZS) yangi mahsulot qo'shing -> Botga zudlik bilan bildirishnoma kelishini tekshiring.
- **Qadam 4:** Qimmatroq mahsulot narxiga chegirma berib, uni 200,000 UZS dan pastroq qilib yangilang -> Botga chegirma xabari kelishini tasdiqlang.
