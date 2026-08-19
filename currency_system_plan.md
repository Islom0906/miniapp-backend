# Kurs Valyuta Sozlamalari va Tarixi Tizimi (Implementation Plan)

Ushbu reja tenant yaratilayotganda pul birligini tanlash (USD yoki UZS), har bir do'kon uchun alohida kurs kiritish (POST orqali) va kurslar tarixini saqlab borish tizimini loyihalashtiradi.

---

## 1. Tizim Arxitekturasi (System Design)

```mermaid
erdiagram
    TENANT {
        ObjectId id
        string name
        string currency "USD | UZS"
    }
    CURRENCY_RATE {
        ObjectId id
        ObjectId tenantId
        number rate
        date createdAt
    }
    PRODUCT {
        ObjectId id
        ObjectId tenantId
        number price "USD yoki UZSda saqlanadi"
        number discount_price
    }
    TENANT ||--o{ CURRENCY_RATE : "kurslar tarixi"
    TENANT ||--o{ PRODUCT : "mahsulotlar"
```

### Biznes Qoidalar:
1. **Pul birligi (`currency`):** Tenant (do'kon) yaratilayotganda uning asosiy pul birligi `currency` belgilanadi: `'USD'` yoki `'UZS'`.
2. **Agar UZS bo'lsa:** Hech qanday konversiya bajarilmaydi. Mahsulot narxlari qanday bo'lsa shundayligicha ko'rsatiladi va sotiladi.
3. **Agar USD bo'lsa:** Mahsulot narxi USD valyutasida kiritiladi. Mijozga ko'rsatilayotganda va buyurtma berilayotganda u eng so'nggi qo'shilgan **faol kurs (Active Rate)** bo'yicha so'mga (UZS) ko'paytirib hisoblanadi.
4. **Kurslar Tarixi (`CurrencyRate`):** Har safar kurs o'zgarganda sotuvchi yangi kursni `POST` qiladi. Tizim eng oxirgi kiritilgan kursni (sana bo'yicha) **faol kurs** deb biladi. Eski kurslar o'chib ketmaydi va tarix uchun saqlanadi.

---

## 2. Populate Xavfsizligi: NestJS pricing Interceptor (Zero-Leak Strategy)

Sizning *"Boshqa joylarda mahsulot populate qilib chaqirilganda qolib ketmaydimi?"* degan xavotiringiz juda o'rinli. Agar biz narxni faqat `ProductService`da aylantirsak, `favorites.populate('productId')` yoki savatchani yuklaganda dollar narxi chiqib ketishi mumkin edi.

Buni butunlay hal qilish va 100% xavfsizlikni ta'minlash uchun biz **NestJS Interceptor** yondashuvini qo'llaymiz. Bu interceptor:
1. Faqat `/v1/store/` (storefront/client) marshrutlarini ushlaydi. Admin paneldagi dollar narxlari o'zgarishsiz qoladi (chunki admin dollarda tahrirlaydi).
2. Chiqib ketayotgan JSON ma'lumotni **rekursiv (ichma-ich)** tekshiradi va qayerda mahsulot obyekti (`price`, `title`, `categoryId` maydonlari bor obyekt) bo'lsa, uning narxini faol kursga ko'paytiradi.
3. Bitta so'rovda kursni faqat **bir marta** bazadan olib, keshlab ishlatadi (N+1 query muammosini oldini oladi).

#### Interceptor Mantiqi (`product-pricing.interceptor.ts`):
```typescript
// src/common/interceptors/product-pricing.interceptor.ts
import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable, from } from 'rxjs';
import { mergeMap } from 'rxjs/operators';
import { TenantService } from '../../modules/tenant/tenant.service';

@Injectable()
export class ProductPricingInterceptor implements NestInterceptor {
  constructor(private readonly tenantService: TenantService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const isStorefront = request.url.includes('/v1/store');

    if (!isStorefront) {
      return next.handle();
    }

    return next.handle().pipe(
      mergeMap(async (data) => {
        if (!data) return data;

        const tenantId = request.query.tenantId || this.extractTenantId(data);
        if (!tenantId) return data;

        const rate = await this.tenantService.getActiveRate(tenantId);
        if (rate === 1) return data;

        return this.convertPrices(data, rate);
      }),
    );
  }

  private extractTenantId(obj: any): string | null {
    if (!obj || typeof obj !== 'object') return null;
    if (obj.tenantId) return obj.tenantId.toString();
    if (Array.isArray(obj)) {
      for (const item of obj) {
        const id = this.extractTenantId(item);
        if (id) return id;
      }
    } else {
      for (const key of Object.keys(obj)) {
        const id = this.extractTenantId(obj[key]);
        if (id) return id;
      }
    }
    return null;
  }

  private convertPrices(obj: any, rate: number): any {
    if (!obj || typeof obj !== 'object') return obj;

    if (Array.isArray(obj)) {
      return obj.map(item => this.convertPrices(item, rate));
    }

    // Mahsulot ekanligini tekshirish
    const isProduct = obj.price !== undefined && obj.title !== undefined && obj.categoryId !== undefined;
    if (isProduct) {
      const p = { ...obj };
      // Agar mongoose document bo'lsa, toJSON qilib plain object qilamiz
      const plain = p.toJSON ? p.toJSON() : p;
      
      plain.price = plain.price * rate;
      if (plain.discount_price) {
        plain.discount_price = plain.discount_price * rate;
      }
      if (plain.variants) {
        plain.variants = plain.variants.map((v: any) => {
          const newV = { ...v };
          if (newV.price) newV.price = newV.price * rate;
          if (newV.discount_price) newV.discount_price = newV.discount_price * rate;
          return newV;
        });
      }
      return plain;
    }

    const newObj = { ...obj };
    for (const key of Object.keys(newObj)) {
      newObj[key] = this.convertPrices(newObj[key], rate);
    }
    return newObj;
  }
}
```

---

## 3. Ma'lumotlar Bazasi Modeli (Database Schemas)

### A. Tenant Schema Update (`tenant.schema.ts`)
[tenant.schema.ts](file:///home/islom/WebstormProjects/miniapp-backend/src/modules/tenant/schemas/tenant.schema.ts) ga pul birligi maydoni qo'shiladi:
```typescript
  @Prop({ type: String, enum: ['USD', 'UZS'], default: 'UZS' })
  currency: 'USD' | 'UZS';
```

### B. [NEW] Currency Rate Schema (`currency-rate.schema.ts`)
Kurslar tarixini saqlash uchun yangi schema yaratiladi:
```typescript
// src/modules/tenant/schemas/currency-rate.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument, Types } from 'mongoose';

export type CurrencyRateDocument = HydratedDocument<CurrencyRate>;

@Schema({ timestamps: { createdAt: true, updatedAt: false } })
export class CurrencyRate {
  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true })
  tenantId: Types.ObjectId;

  @Prop({ required: true, type: Number })
  rate: number;

  createdAt?: Date;
}

export const CurrencyRateSchema = SchemaFactory.createForClass(CurrencyRate);
CurrencyRateSchema.index({ tenantId: 1, createdAt: -1 });
```

---

## 4. Proposed Changes (Koddagi o'zgarishlar)

### A. Tenant Moduli: Yangi endpoints
`Tenant` moduliga kurs kiritish va eng oxirgi faol kursni olish metodlari qo'shiladi.

1. **`POST /tenant/currency-rates`:** Yangi kurs qo'shish.
2. **`GET /tenant/currency-rates/active`:** Faol kursni olish.
3. **`GET /tenant/currency-rates/history`:** Kurslar tarixini olish.

#### Active Rate Helper (Tenant Service):
```typescript
async getActiveRate(tenantId: string): Promise<number> {
  const tenant = await this.tenantModel.findById(tenantId).exec();
  if (!tenant || tenant.currency === 'UZS') {
    return 1;
  }
  const latestRate = await this.currencyRateModel
    .findOne({ tenantId: new Types.ObjectId(tenantId) })
    .sort({ createdAt: -1 })
    .exec();
  return latestRate ? latestRate.rate : 1;
}
```

### B. Order Service: Buyurtma hisob-kitobi
Buyurtma yaratilayotgan paytda faol kurs olinadi va mahsulot narxi ko'paytirilib UZS valyutasida buyurtmaga yoziladi:
```typescript
// src/modules/order/order.service.ts
const rate = await this.tenantService.getActiveRate(tenantId);
// ...
const itemTotalPrice = (product.discount_price || product.price) * rate * item.quantity;
```

---

## 5. Admin Panel UI/UX yangilanishi

1. **Do'kon yaratish & Tahrirlash (Settings):**
   * Do'kon sozlamalarida pul birligini tanlash uchun Select qo'shiladi: `USD` yoki `UZS`.
2. **Kurs kiritish interfeysi (Settings):**
   * Agar `USD` tanlansa, **"Yangi kurs qo'shish"** inputi va **"Kurslar tarixi"** jadvali ko'rsatiladi. Yangi kurs kiritilganda `POST` so'rovi yuboriladi va faol kurs darhol yangilanadi.

---

## 6. Verification Plan (Tekshirish Rejasi)

### Avtomatlashtirilgan testlar:
1. `CurrencyRate` schema va endpoints uchun unit testlar yoziladi.
2. `ProductPricingInterceptor` uchun test holatlari yoziladi.

### Qo'lda tekshirish:
1. UZS pul birligidagi do'konda mahsulot narxlari ko'paytirilmasligi tekshiriladi.
2. USD do'konida yangi kurs qo'shiladi va mini-app narxlari o'zgarishi, eski kurslar tarixi saqlanib qolishi tekshiriladi.
