# Tizimda Moslashuvchan Narxlar va Skidkalar Yechimi (Pricing Solution Guide)

Ushbu qo'llanmada do'kon (tenant) egalari uchun mahsulotlarga **umumiy (yagona) narx** berish yoki **har bir variant uchun alohida narx** belgilash, shuningdek skidkalarni to'g'ri hisoblash bo'yicha mukammal yechim taqdim etiladi.

---

## 1. Umumiy Konseptsiya (Architecture Design)

Foydalanuvchilar (tenant) uchun qulay interfeys yaratish va backendda ma'lumotlar bazasi so'rovlarini (filtrlar, saralash) tezkor ishlashini ta'minlash uchun biz quyidagi yondashuvni taklif qilamiz:

* **`hasVariantPricing` (Flag):** Mahsulot darajasida yangi boolean bayroq qo'shiladi. Bu bayroq admin panelda narx qanday kiritilishini boshqaradi va backendda narx hisoblash mantig'ini belgilaydi.
* **Merosxo'rlik (Inheritance):** Agar variantda alohida narx belgilanmagan bo'lsa (yoki `hasVariantPricing: false` bo'lsa), u avtomatik ravishda mahsulotning asosiy narxini oladi.
* **Avtomatik Minimal Narx (Min-Price Sync):** Agar variantlar uchun alohida narxlar belgilangan bo'lsa (`hasVariantPricing: true`), backend mahsulotning asosiy `price` va `discount_price` maydonlarini **eng arzon variant** narxi bilan avtomatik yangilaydi. Bu mahsulotlarni qidirish (search), narx bo'yicha filtrlash (min/max price) va saralash (sorting) ishlari tez va to'g'ri ishlashi uchun juda muhimdir.

---

## 2. Backend (Mongoose Schema & DTO) O'zgarishlari

### A. Schema O'zgarishi (`product.schema.ts`)
[product.schema.ts](file:///home/islom/WebstormProjects/miniapp-backend/src/modules/product/schemas/product.schema.ts) fayliga `hasVariantPricing` maydonini qo'shamiz va variantlar ichidagi narx maydonlarini majburiydan ixtiyoriyga o'tkazamiz.

```typescript
// src/modules/product/schemas/product.schema.ts

// ...
export class Product {
  // Asosiy narxlar (hasVariantPricing = false bo'lganda ishlatiladi yoki variantlar narxining eng kichigi bo'ladi)
  @Prop({ required: true })
  price: number;

  @Prop({ default: 0, index: true })
  discount_price?: number;

  // Variantlar bo'yicha narx belgilash bayrog'i
  @Prop({ type: Boolean, default: false })
  hasVariantPricing: boolean;

  // ...

  @Prop({
    type: [
      {
        price: { type: Number, required: false }, // Ixtiyoriyga aylantiramiz
        discount_price: { type: Number, required: false },
        inStock: { type: Boolean, default: true },
        attributes: { type: Map, of: String, default: {} },
      },
    ],
    default: [],
  })
  variants?: {
    price?: number;          // Endi ixtiyoriy
    discount_price?: number; // Endi ixtiyoriy
    inStock?: boolean;
    attributes: Map<string, string>;
  }[];
}
```

### B. DTO O'zgarishi (`create-product.dto.ts`)
DTO-da ham `hasVariantPricing` maydonini kiritish va validatsiyani moslashtirish kerak.

---

## 3. Backend Mantiqiy Qismi (Business Logic)

Mahsulot yaratilayotganda yoki tahrirlanayotganda narxlar integratsiyasini to'g'rilash uchun [product.service.ts](file:///home/islom/WebstormProjects/miniapp-backend/src/modules/product/product.service.ts) ichida quyidagi yordamchi funksiyani qo'llaymiz.

### Narxlarni Normalizatsiya Qilish Helperi:
```typescript
function normalizeProductPrices(productData: any) {
  // Agar variantlar bo'yicha alohida narx belgilansa
  if (productData.hasVariantPricing && productData.variants && productData.variants.length > 0) {
    
    // Har bir variantda narx kiritilganligini tekshiramiz
    const validVariants = productData.variants.filter((v: any) => typeof v.price === 'number');
    
    if (validVariants.length > 0) {
      // Eng kichik narxga ega bo'lgan variantni topamiz
      const cheapestVariant = validVariants.reduce(
        (min: any, cur: any) => (cur.price < min.price ? cur : min),
        validVariants[0]
      );
      
      // Mahsulotning asosiy narxlarini eng arzon variant narxiga tenglashtiramiz
      productData.price = cheapestVariant.price;
      productData.discount_price = cheapestVariant.discount_price || 0;
    }
  } else {
    // Agar barcha variantlar uchun yagona narx bo'lsa (hasVariantPricing = false)
    // Variantlar ichidagi narx maydonlarini tozalab yuboramiz (ortiqcha ma'lumot saqlamaslik va chalkashmaslik uchun)
    if (productData.variants) {
      productData.variants = productData.variants.map((v: any) => {
        const { price, discount_price, ...rest } = v;
        return rest; // Variant narxlari o'chiriladi, chunki ular asosiy narxni meros qilib oladi
      });
    }
  }
  return productData;
}
```

> [!TIP]
> Bu yordamchi funksiya `create` va `update` metodlarida chaqiriladi. Natijada ma'lumotlar bazasida narxlar har doim toza va tartibli saqlanadi.

### Mini-app (Client) API uchun Virtual Fields / Transform
Mijoz ilovasiga (frontend yoki telegram botga) variantlarni yuborishda, agar `hasVariantPricing` false bo'lsa, variantlar obyektlarida narxlarni to'ldirib yuborish mumkin:

```typescript
// Ilovaga mahsulotni jo'natishda:
const formattedVariants = product.variants.map(variant => ({
  ...variant,
  price: product.hasVariantPricing ? (variant.price ?? product.price) : product.price,
  discount_price: product.hasVariantPricing ? (variant.discount_price ?? product.discount_price) : product.discount_price,
}));
```

---

## 4. Admin Panel UI/UX Dizayni (Qulaylik Yechimi)

Admin panelda bu mantiq tenant (sotuvchi) uchun oson bo'lishi kerak. Quyidagi UI strukturani taklif qilamiz:

```mermaid
graph TD
    A[Mahsulot Formasi] --> B{Narx Turi Tanlovi}
    B -- "Yagona narx (Barcha variantlarga bir xil)" --> C[Asosiy Narx & Skidka maydonlarini ko'rsatish]
    C --> D[Variantlar jadvalida Narx maydonlarini yashirish / faqat o'qish uchun qilish]
    
    B -- "Alohida narx (Har bir variantga har xil)" --> E[Asosiy Narx inputlarini yashirish / bloklash]
    E --> F[Variantlar jadvalida har bir variant uchun alohida Narx & Skidka kiritish]
```

### UI Interfeysi Qadamlari:

1. **Narxlash Turi (Radio Group / Switch):**
   * **Variant A:** "Barcha variantlar uchun yagona narx" (Default)
   * **Variant B:** "Har bir variant uchun alohida narx"

2. **Dinamik Inputlar:**
   * Sotuvchi **"Yagona narx"**ni tanlasa:
     * Mahsulot sahifasida umumiy **"Narx"** va **"Skidka narxi"** inputlari faol bo'ladi.
     * Variantlar ro'yxatida narx ustunlari yashiriladi yoki faqat ma'lumot sifatida (Read-only) ko'rinadi.
   * Sotuvchi **"Alohida narx"**ni tanlasa:
     * Asosiy **"Narx"** va **"Skidka narxi"** inputlari bloklanadi (disabled) va uning o'rniga *"Narx variantlar bo'yicha hisoblanadi (Eng arzoni: ...)"* degan ko'rinishda yozuv chiqadi.
     * Variantlar jadvalidagi har bir qatorda **"Narx"** va **"Chegirmali Narx"** kiritish maydonlari ochiladi.

3. **Chegirma (Skidka) Qoidalari:**
   * Skidka foiz (%) yoki aniq summa ko'rinishida bo'lishi mumkin.
   * Agar yagona narx bo'lsa: `Skidka narxi = Asosiy Narx - Chegirma summasi`.
   * Agar alohida narx bo'lsa: Har bir variant uchun individual `discount_price` kiritiladi. Agar biror variantda skidka bo'lmasa, uning `discount_price` maydoni bo'sh qoldiriladi.

---

## 5. Taklif Etilgan Yondashuvning Afzalliklari

| Kategoriya | Afzalliklari |
| :--- | :--- |
| **Qidiruv va Filtr (Performance)** | Mahsulot darajasidagi `price` va `discount_price` har doim eng minimal variant narxini saqlagani uchun, xaridorlar "Narxi 50 000 so'mdan kam mahsulotlar" deb qidirganda bazadan mahsulotlarni filtrlash juda oson bo'ladi. |
| **Tushunarlilik (UX)** | Sotuvchi har bir variantga qayta-qayta bir xil narx yozib chiqishdan qutuladi. Bir o'zgartirish bilan barcha variantlar narxini boshqara oladi. |
| **Moslashuvchanlik (Business)** | Istalgan vaqtda yagona narxdan variantlar narxiga yoki aksincha o'tish imkoni mavjud bo'ladi. |
