# Quickstart & Verification Guide: GET Queries Optimization

Ushbu qo'llanma barcha optimallashtirilgan GET va GET by ID so'rovlarini tekshirish, tezlikni o'lchash va regressiya yo'qligini isbotlash uchun mo'ljallangan.

---

## 1. Dastlabki Talablar (Prerequisites)

- Node.js $\ge 18$ va npm
- Ishlayotgan MongoDB server (`.env` dagi `MONGODB_URI` orqali ulangan)
- Loyiha tobe'liklari o'rnatilgan (`npm install`)

---

## 2. Serverni Ishga Tushirish va Indekslarni Tekshirish

```bash
# Serverni test/development rejimida ishga tushirish
npm run start:dev
```

Mongoose ulanishi amalga oshgach, sxemalardagi barcha yangi indekslar MongoDB da avtomatik yaratiladi (yoki MongoDB Compass/mongosh orqali `db.products.getIndexes()` bilan tekshiriladi).

---

## 3. Tezlik va Benchmark Tekshiruvlari (Verification Scenarios)

### Ssenariy 1: Mahsulotlar Ro'yxati va Sahifalash (Storefront)
```bash
# Storefront mahsulotlar ro'yxati (filtrlash va sahifalash bilan)
curl -w "\nTime: %{time_total}s\n" -X GET "http://localhost:3000/api/v1/store/products?page=1&limit=10&search=sam" \
  -H "x-tenant-id: YOUR_TENANT_ID"
```
- **Kutilgan natija**: Qaytish vaqti $< 0.3\text{s}$ (300ms), `data` va `pagination` to'liq qaytadi.

### Ssenariy 2: Mahsulot Tafsilotlari (GET by ID)
```bash
# Bitta mahsulot tafsiloti
curl -w "\nTime: %{time_total}s\n" -X GET "http://localhost:3000/api/v1/store/products/PRODUCT_ID" \
  -H "x-tenant-id: YOUR_TENANT_ID"
```
- **Kutilgan natija**: Qaytish vaqti $< 0.15\text{s}$ (150ms).

### Ssenariy 3: Tenant Admin Buyurtmalar Ro'yxati (N+1 Tekshiruvi)
```bash
# Admin buyurtmalar ro'yxati (bog'langan client va mahsulotlar bilan)
curl -w "\nTime: %{time_total}s\n" -X GET "http://localhost:3000/api/tenant-admin/orders" \
  -H "Authorization: Bearer YOUR_ADMIN_JWT_TOKEN"
```
- **Kutilgan natija**: Qaytish vaqti $< 0.4\text{s}$ (400ms), N+1 populatesiz bitta agregatsiya natijasi.

### Ssenariy 4: Dashboard Statistikasi
```bash
# Dashboard KPI va analitika
curl -w "\nTime: %{time_total}s\n" -X GET "http://localhost:3000/api/tenant-admin/dashboard/stats" \
  -H "Authorization: Bearer YOUR_ADMIN_JWT_TOKEN"
```
- **Kutilgan natija**: Qaytish vaqti $< 0.5\text{s}$ (500ms).

---

## 4. Avtomatik Kod Sifati va Build Tekshiruvi

```bash
npm run lint
npm run build
```
