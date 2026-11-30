# Quickstart: Ko'p tilli tizim va avtomatik tarjimani tekshirish qo'llanmasi

Ushbu qo'llanma ko'p tilli kontent tizimi, avtomatik tarjima va bazaviy migratsiyani ishlab chiqilgandan so'ng bosqichma-bosqich tekshirish (end-to-end validation) tartibini ko'rsatadi.

## 1. Talablar va Muhit (Prerequisites)

- Node.js 18+ va npm
- MongoDB ishga tushirilgan bo'lishi
- Yangi kutubxona o'rnatilgan bo'lishi:
  ```bash
  npm install google-translate-api-x
  ```
- Loyiha xatosiz qurilishi:
  ```bash
  npm run build
  ```

---

## 2. Bazaviy Migratsiyani Sinash (Migration Validation)

Mavjud bazadagi mahsulotlar, kategoriyalar va bannerlarga yangi maydonlarni qo'shish:

1. **Migratsiyani bajarish (`up`)**:
   ```bash
   npx migrate-mongo up
   ```
   **Kutilayotgan natija**: Migratsiya xatosiz yakunlanadi, barcha eski yozuvlar yangi maydonlarga ega bo'ladi (`title_ru: null`, `title_en: null`, va h.k.).

2. **Qaytarishni tekshirish (`down`)**:
   ```bash
   npx migrate-mongo down
   npx migrate-mongo up
   ```
   **Kutilayotgan natija**: Qaytarish va qayta qo'llash (idempotency) hech qanday ma'lumot yo'qotishisiz muvaffaqiyatli ishlaydi.

---

## 3. Avtomatik Tarjima Endpointini Sinash (Admin Translate API)

Tenant admin tokeni orqali paketli tarjima so'rovini yuborish:

```bash
curl -X POST "http://localhost:3000/api/tenant-admin/translate" \
  -H "Authorization: Bearer <TENANT_ADMIN_JWT_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "texts": {
      "title": "Erkaklar sport poyabzali",
      "text": "Yugurish uchun qulay krossovka",
      "colors": ["Qora", "Oq", "Ko\'k"]
    }
  }'
```

**Kutilayotgan natija**:
- HTTP Status `200 OK`
- Javobda bir vaqtning o'zida `ru` va `en` bloklarida to'liq tarjimalar qaytadi.
- Javob vaqti $\le 3\text{ soniya}$.

Tafsilotlar: [admin-translate-api.md](contracts/admin-translate-api.md).

---

## 4. Mahsulot Yaratish va Saqlash (Product CRUD)

1. Admin panel orqali (yoki POST so'rovi bilan) mahsulot yaratiladi:
   - `title`: "Erkaklar krossovkasi"
   - `title_ru`: "Мужские кроссовки"
   - `title_en`: "Men's sneakers"
2. Mahsulot bazada to'liq saqlangani tasdiqlanadi.

---

## 5. Storefront Ko'p Tilli O'qishni Sinash (Storefront API)

### 5.1 Rus tilida so'rash (`lang=ru`)
```bash
curl "http://localhost:3000/api/v1/store/products?tenantId=<TENANT_ID>&lang=ru"
```
**Kutilayotgan natija**:
- Natijadagi `title` maydoni "Мужские кроссовки" bo'ladi.
- Javobda alohida `title_ru` yoki `title_en` maydonlari chiqmaydi (struktura buzilmaydi).
- So'rov vaqti $\le 500\text{ms}$.

### 5.2 Ingliz tilida so'rash (`lang=en`)
```bash
curl "http://localhost:3000/api/v1/store/products?tenantId=<TENANT_ID>&lang=en"
```
**Kutilayotgan natija**:
- Natijadagi `title` maydoni "Men's sneakers" bo'ladi.

### 5.3 Zaxira tilga qaytish (Fallback)
Ruscha tarjimasi yo'q mahsulot uchun `lang=ru` bilan so'rov yuborilganda:
**Kutilayotgan natija**:
- Bo'shliq yoki null o'rniga sukut bo'yicha asosiy o'zbekcha `title` qaytadi.

### 5.4 Universal Ko'p Tilli Qidiruv
```bash
curl "http://localhost:3000/api/v1/store/products?tenantId=<TENANT_ID>&lang=en&search=krossovka"
```
**Kutilayotgan natija**:
- Qidiruv so'zi o'zbekcha kiritilgan bo'lsa ham mahsulot topiladi va mijoz so'ragan ingliz tilida qaytariladi.

Tafsilotlar: [storefront-multilingual-api.md](contracts/storefront-multilingual-api.md).
