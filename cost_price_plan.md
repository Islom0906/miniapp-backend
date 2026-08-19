# Mahsulot Tannarxi (Cost Price) va Foyda Hisobi Tizimi (Implementation Plan)

Ushbu reja mahsulotlarning sotib olingan tannarxini (cost price) tizimga kiritish, buyurtmalarda uni saqlab qolish va do'kon uchun sof foyda (net profit) hisob-kitobini dashboardda ko'rsatish tizimini loyihalashtiradi.

---

## 1. Tizim Arxitekturasi va Biznes Qoidalar (System Design)

1. **Mahsulot Tannarxi (`cost_price`):**
   * Mahsulot yaratilayotganda/tahrirlanayotganda uning boshlang'ich tannarxi (`cost_price`) kiritiladi.
   * Agar mahsulot variantli bo'lsa, har bir variantning o'z tannarxi kiritilishi mumkin (chunki turli o'lcham/ranglarning tannarxi har xil bo'lishi mumkin).
2. **Narxlarni Normalizatsiya Qilish:**
   * Mahsulot narxlari variantlar bo'yicha normalizatsiya qilinayotganda, eng arzon variantning tannarxi mahsulotning asosiy tannarxi (`cost_price`) sifatida belgilanadi.
3. **Xavfsizlik (Data Leak Prevention):**
   * Tannarx faqat do'kon egasi (Admin) uchun ko'rinadi.
   * Xaridorga (Telegram Mini App/Storefront API) tannarx ma'lumotlari **hech qachon yuborilmaydi**. Global storefront interceptorida `cost_price` maydoni chiquvchi JSON payload'dan o'chirib tashlanadi.
4. **Buyurtmadagi Narxni Qulflash (Historical Cost Price Locking):**
   * Xaridor buyurtma bergan paytda, mahsulotning o'sha paytdagi tannarxi `OrderItem` ichidagi `cost_price` maydoniga yoziladi.
   * Bu kelajakda mahsulot tannarxi o'zgarganda ham eski buyurtmalarning foyda hisobi to'g'ri qolishini ta'minlaydi.
5. **Dashboard Foyda Hisob-kitobi:**
   * Sotilgan tovarlarning umumiy tannarxi: $\text{Total Cost} = \sum (\text{item.cost\_price} \times \text{item.quantity})$
   * Sof foyda: $\text{Net Profit} = \text{Total Revenue} - \text{Total Cost}$

---

## 2. Proposed Changes (O'zgarishlar rejasi)

### A. Backend (`miniapp-backend`)

#### [NEW] [20260818170000-add-cost_price-to-products.js](file:///home/islom/WebstormProjects/miniapp-backend/migrations/20260818170000-add-cost_price-to-products.js)
* Mavjud mahsulotlar va ularning variantlari uchun `cost_price`ni `0` qiymat bilan boshlang'ichlashtiruvchi migratsiya faylini yaratish:
```javascript
module.exports = {
  async up(db, client) {
    // 1. Asosiy mahsulotlar uchun cost_price: 0 maydonini qo'shish
    await db.collection('products').updateMany(
      { cost_price: { $exists: false } },
      { $set: { cost_price: 0 } }
    );

    // 2. Variantlar uchun cost_price: 0 maydonini qo'shish (agar variant mavjud bo'lsa va unda cost_price bo'lmasa)
    await db.collection('products').updateMany(
      { variants: { $exists: true, $ne: [] } },
      [
        {
          $set: {
            variants: {
              $map: {
                input: "$variants",
                as: "v",
                in: {
                  $mergeObjects: [
                    "$$v",
                    {
                      cost_price: { $ifNull: ["$$v.cost_price", 0] }
                    }
                  ]
                }
              }
            }
          }
        }
      ]
    );
  },

  async down(db, client) {
    // revert migratsiya
    await db.collection('products').updateMany(
      { cost_price: 0 },
      { $unset: { cost_price: "" } }
    );
  }
};
```

#### [MODIFY] [product.schema.ts](file:///home/islom/WebstormProjects/miniapp-backend/src/modules/product/schemas/product.schema.ts)
* `Product` va uning `variants` massiviga `cost_price` (number, optional, default: 0) maydonlari qo'shiladi (yoki tasdiqlanadi).

#### [MODIFY] [create-product.dto.ts](file:///home/islom/WebstormProjects/miniapp-backend/src/modules/product/dto/create-product.dto.ts)
* `CreateProductDto`, `UpdateProductDto` va variant DTOs maydonlariga `cost_price` (optional, number) validatorlari tekshiriladi va to'ldiriladi.

#### [MODIFY] [product.service.ts](file:///home/islom/WebstormProjects/miniapp-backend/src/modules/product/product.service.ts)
* `normalizeProductPrices` yordamchi metodida va `update` metodida tannarxni normalizatsiya qilish va yangilash.

#### [MODIFY] [product-pricing.interceptor.ts](file:///home/islom/WebstormProjects/miniapp-backend/src/common/interceptors/product-pricing.interceptor.ts)
* `/v1/store/` marshrutlaridan qaytayotgan javoblardan `cost_price` maydonlarini butunlay o'chirib yuborish logikasini qo'shish (Xavfsizlik).

#### [MODIFY] [order.schema.ts](file:///home/islom/WebstormProjects/miniapp-backend/src/modules/order/schemas/order.schema.ts)
* `OrderItem` schemasiga `cost_price: number` maydoni qo'shiladi.

#### [MODIFY] [order.service.ts](file:///home/islom/WebstormProjects/miniapp-backend/src/modules/order/order.service.ts)
* Buyurtma yaratish paytida mahsulot (yoki variant) tannarxini valyuta kursiga ko'paytirib, `cost_price`ga yozish.

#### [MODIFY] [dashboard.service.ts](file:///home/islom/WebstormProjects/miniapp-backend/src/modules/dashboard/dashboard.service.ts)
* `getStats` metodidagi aggregatsiyani yangilab, umumiy harajat (`totalCost`) va sof foyda (`netProfit`) hisobini qo'shish va qaytarish.

---

### B. Admin Panel (`miniapp-admin`)

#### [MODIFY] [ProductForm.tsx](file:///home/islom/WebstormProjects/miniapp-admin/src/components/ProductForm.tsx)
* Asosiy formaga "Себестоимость" (Tannarxi) inputini qo'shish.
* Variantlar jadvaliga "Себестоимость" ustunini qo'shish.

#### [MODIFY] [TenantAdminDashboard.tsx](file:///home/islom/WebstormProjects/miniapp-admin/src/pages/TenantAdminDashboard.tsx)
* KPI kartochkalari orasida **"Чистая прибыль" (Sof foyda)** kartochkasini ko'rsatish.

---

## 3. Verification Plan (Tekshirish Rejasi)

### Avtomatlashtirilgan testlar:
* Loyihani `npm run build` orqali muvaffaqiyatli kommilyatsiyadan o'tkazish.
* `product.service.spec.ts` unit testlarini yangilash va ishga tushirish.
* `npx migrate-mongo up` orqali migratsiyani tekshirish.

### Qo'lda tekshirish:
1. Mahsulot yaratganda tannarx (`cost_price`) kiritish.
2. Xaridor API sini tekshirish: chiquvchi JSON'da `cost_price` yo'qligini tekshirish (Leak test).
3. Buyurtma berish va buyurtma obyektida `cost_price` saqlanganligini tekshirish.
4. Dashboardda umumiy daromad bilan birga sof foyda to'g'ri hisoblanayotganini tekshirish.
