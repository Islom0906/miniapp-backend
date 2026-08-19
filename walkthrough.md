# Walkthrough - Mahsulotlarga Comment Yozish Tizimi

Ushbu loyihada mahsulotlar uchun sharh qoldirish, rasm yuklash (maksimal 5MB va faqat rasm formatlari), baholash, xaridorlikni tekshirish (isVerifiedBuyer), paginatsiya va moderator boshqaruvi funksiyalari to'liq amalga oshirildi.

---

## Amalga Oshirilgan Ishlar

1. **Product Schema Yangilanishi:**
   - [`src/modules/product/schemas/product.schema.ts`](file:///home/islom/WebstormProjects/miniapp-backend/src/modules/product/schemas/product.schema.ts) fayliga o'rtacha reyting (`rating`) va sharhlar soni (`reviewsCount`) kesh-maydonlari qo'shildi.

2. **Comment sxemasi (Mongoose Schema):**
   - [`src/modules/comment/schemas/comment.schema.ts`](file:///home/islom/WebstormProjects/miniapp-backend/src/modules/comment/schemas/comment.schema.ts) yaratildi. Bu faylda sharh matni, bahosi, tasdiqlanganlik holati (`isApproved`), sotib olgan xaridor belgisi (`isVerifiedBuyer`) va yuklangan rasm ID'lari (`imageIds`) saqlanadi.

3. **Comment Yozish DTO va Validatsiyalar:**
   - [`src/modules/comment/dto/create-comment.dto.ts`](file:///home/islom/WebstormProjects/miniapp-backend/src/modules/comment/dto/create-comment.dto.ts) va [`src/modules/comment/dto/toggle-approval.dto.ts`](file:///home/islom/WebstormProjects/miniapp-backend/src/modules/comment/dto/toggle-approval.dto.ts) yaratildi.

4. **CommentService Biznes Logikasi:**
   - [`src/modules/comment/comment.service.ts`](file:///home/islom/WebstormProjects/miniapp-backend/src/modules/comment/comment.service.ts) yaratildi. Quyidagilarni ta'minlaydi:
     - Sharh yozilayotganda `Order` modelidan mijozning ushbu mahsulotni sotib olgani va buyurtma holati `DELIVERED`/`COMPLETED` ekani tekshirilib `isVerifiedBuyer: true` o'rnatiladi.
     - Rasmlarni `FileService` yordamida medias papkasiga yuklaydi va ulaydi.
     - Sharh qo'shilganda/o'chirilganda mahsulot o'rtacha reytingi (`rating`) va sharhlar sonini qayta hisoblaydi (`updateProductRating`).

5. **API Kontrollerlar:**
   - **Mijozlar uchun API:** [`src/modules/comment/comment-public.controller.ts`](file:///home/islom/WebstormProjects/miniapp-backend/src/modules/comment/comment-public.controller.ts) orqali sharh yozish (rasm yuklash interceptor'i, 5MB cheklovi va rasm filteri) va sharhlarni olish (paginatsiya va `isVerifiedBuyer` filtri) ta'minlandi.
   - **Adminlar uchun API:** [`src/modules/comment/comment.controller.ts`](file:///home/islom/WebstormProjects/miniapp-backend/src/modules/comment/comment.controller.ts) do'kon adminlariga sharhlarni ko'rish, tasdiqlash/yashirish va o'chirish imkonini beradi.

6. **Modul Sozlamalari:**
   - Yangi modul [`src/modules/comment/comment.module.ts`](file:///home/islom/WebstormProjects/miniapp-backend/src/modules/comment/comment.module.ts) yaratildi.
   - Ilovaning asosiy [`src/app.module.ts`](file:///home/islom/WebstormProjects/miniapp-backend/src/app.module.ts) modulida `CommentModule` ro'yxatdan o'tkazildi.

---

## Tekshiruv Natijalari (Verification Results)

- **Avtomatlashtirilgan build:**
  Backend loyihasi to'liq muvaffaqiyatli build qilindi:
  ```bash
  npm run build
  ```
  *Natija: Exit code 0 (hech qanday TypeScript yoki sintaksis xatolar aniqlanmadi).*

---

## miniapp-admin & Storefront uchun Integratsiya Eslatmalari

### Storefront: Sharh Yozish API
- **Method:** `POST /api/v1/store/comments` (Multipart Form-Data)
- **Body parameters:**
  - `productId` (string, required)
  - `text` (string, required)
  - `rating` (number: 1-5, required)
  - `images` (fayllar massivi, max: 5 ta rasm, har biri max: 5MB, jpeg/png/webp/gif)

### Storefront & Admin: Sharhlar ro'yxati (Paginatsiya va Filtr bilan)
- **Storefront URL:** `GET /api/v1/store/comments?productId=<id>&page=1&limit=10&isVerifiedBuyer=true`
- **Admin URL:** `GET /api/tenant-admin/comments?page=1&limit=10&isVerifiedBuyer=true` (Tenant scope guard orqali tenantId avtomatik biriktiriladi).
