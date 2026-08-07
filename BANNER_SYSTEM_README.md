# 🎯 Banner Management System - Complete Documentation

## 📚 Fayllar va Dokumentatsiyalar

| Fayl | Tavsif |
|------|--------|
| `BANNER_SYSTEM_README.md` | Ushbu fayl - umumiy yo'riqnoma |
| `src/modules/banner/README.md` | Backend API texnik dokumentatsiyasi |
| `ADMIN_PANEL_IMPLEMENTATION.md` | Frontend admin panel to'liq implementatsiya yo'riqnomasi |
| `QUICK_PROMPTS.md` | AI uchun copy-paste promptlar |
| `API_TESTING_GUIDE.md` | Postman va cURL test misollari |

---

## 🚀 Tez Boshlash

### 1. Backend Tayyor
```bash
# Server ishga tushirish
npm run start:dev

# Server: http://localhost:4100
# Swagger: http://localhost:4100/api-docs
```

### 2. Frontend Yaratish (3 variant)

#### Variant A: AI bilan (Eng tez)
```
1. QUICK_PROMPTS.md dan "Prompt 1" ni copy qiling
2. Claude.ai yoki ChatGPT ga paste qiling
3. To'liq kod oling
4. Loyihangizga qo'shing
```

#### Variant B: Step-by-step
```
1. ADMIN_PANEL_IMPLEMENTATION.md ni oching
2. Component qo'llanmasini kuzatib boring
3. Har bir komponentni alohida yarating
4. Integration qiling
```

#### Variant C: Testing faqat
```
1. API_TESTING_GUIDE.md dan Postman collection oling
2. Postman ga import qiling
3. Test qiling
4. Frontend keyin yarating
```

---

## 📋 Nima Yaratildi?

### Backend (✅ Tayyor)

```
src/modules/banner/
├── schemas/
│   └── banner.schema.ts          # MongoDB model
├── dto/
│   ├── create-banner.dto.ts      # Validation
│   └── update-banner.dto.ts      # Validation
├── banner.service.ts             # Business logic
├── banner.controller.ts          # Admin endpoints
├── banner-public.controller.ts   # Public endpoints
├── banner.module.ts              # Module registration
└── README.md                     # API dokumentatsiya
```

**Features:**
- ✅ Banner CRUD operations
- ✅ Image upload integration
- ✅ Product/Category linking
- ✅ Auto link generation
- ✅ Active/Inactive toggle
- ✅ Display order management
- ✅ Tenant isolation
- ✅ Public API for customers
- ✅ Full TypeScript types
- ✅ Swagger documentation

### Frontend (📝 Promptlar tayyor)

**Kerakli komponenlar:**
```
components/banners/
├── BannerList.tsx         # Bannerlar ro'yxati
├── BannerCard.tsx         # Banner kartochkasi
├── BannerForm.tsx         # Create/Edit form
├── ImageUploader.tsx      # Rasm yuklash
├── ProductSelector.tsx    # Product tanlash
├── CategorySelector.tsx   # Category tanlash
└── BannerStats.tsx        # Statistika
```

---

## 🎨 Admin Panel Yaratish

### Prompt bilan (5 daqiqa)

1. **QUICK_PROMPTS.md** ni oching
2. **Prompt 1** ni copy qiling
3. Claude.ai yoki ChatGPT ga paste qiling:

```
[QUICK_PROMPTS.md dan "Prompt 1: Complete Admin Panel" ni paste qiling]
```

4. Olgan kodni loyihangizga qo'shing
5. Dependencies o'rnating:

```bash
npm install @tanstack/react-query axios react-hook-form @hookform/resolvers zod
npm install react-dropzone lucide-react
npx shadcn-ui@latest init
npx shadcn-ui@latest add button input select dialog toast
```

6. Ishga tushiring!

---

## 📊 API Endpoints

### Admin Endpoints (Auth kerak)

```
POST   /api/tenant-admin/banners           - Banner yaratish
GET    /api/tenant-admin/banners           - Barcha bannerlar
GET    /api/tenant-admin/banners/active    - Aktiv bannerlar
GET    /api/tenant-admin/banners/:id       - Bitta banner
PATCH  /api/tenant-admin/banners/:id       - Yangilash
DELETE /api/tenant-admin/banners/:id       - O'chirish
PATCH  /api/tenant-admin/banners/:id/toggle-active  - Toggle
PATCH  /api/tenant-admin/banners/:id/reorder        - Reorder
```

### Public Endpoint (Auth yo'q)

```
GET /api/api/v1/store/banners?tenantId=xxx  - Aktiv bannerlar
```

### Helper Endpoints

```
POST /api/file/medias                      - Rasm yuklash
GET  /api/tenant-admin/products            - Productlar
GET  /api/tenant-admin/categories          - Kategoriyalar
```

---

## 🔄 Ishlatish Jarayoni

### 1. Rasm Yuklash

```bash
POST /api/file/medias
Content-Type: multipart/form-data

FormData: media=<image_file>
```

**Response:**
```json
[{ "_id": "image123", "url": "/medias/abc.jpg" }]
```

### 2. Banner Yaratish

```bash
POST /api/tenant-admin/banners
{
  "imageId": "image123",
  "linkType": "product",
  "linkId": "product456",
  "title": "Summer Sale",
  "displayOrder": 1
}
```

**Response:**
```json
{
  "_id": "banner789",
  "link": "/products/product456",  // ✨ Auto-generated
  "linkedProduct": {
    "title": "iPhone 15 Pro",
    "price": 1299
  },
  ...
}
```

### 3. Frontend da Ko'rsatish

```javascript
// Bannerlarni olish
const banners = await fetch('/api/api/v1/store/banners?tenantId=xxx');

// Banner bosilganda
banner.forEach(b => {
  onClick={() => navigate(b.link)}  // ← Backend link
});
```

---

## 📱 Frontend Misol

### React Component

```tsx
function BannerSlider({ tenantId }) {
  const [banners, setBanners] = useState([]);

  useEffect(() => {
    fetch(`/api/api/v1/store/banners?tenantId=${tenantId}`)
      .then(res => res.json())
      .then(setBanners);
  }, [tenantId]);

  return (
    <div className="banner-carousel">
      {banners.map(banner => (
        <div
          key={banner._id}
          onClick={() => window.location.href = banner.link}
        >
          <img src={banner.imageId.url} alt={banner.title} />
          <h3>{banner.title}</h3>

          {/* Product info */}
          {banner.linkedProduct && (
            <div>
              <p>{banner.linkedProduct.title}</p>
              <span>${banner.linkedProduct.price}</span>
            </div>
          )}

          {/* Category info */}
          {banner.linkedCategory && (
            <p>Category: {banner.linkedCategory.name}</p>
          )}
        </div>
      ))}
    </div>
  );
}
```

---

## 🧪 Testing

### Postman bilan

1. **API_TESTING_GUIDE.md** ni oching
2. Postman collection JSON ni copy qiling
3. Postman ga import qiling
4. Environment o'rnating:
   - `base_url`: http://localhost:4100/api
   - `jwt_token`: Your JWT token
5. Barcha endpointlarni test qiling

### cURL bilan

```bash
# 1. Rasm yuklash
curl -X POST http://localhost:4100/api/file/medias \
  -H "Authorization: Bearer TOKEN" \
  -F "media=@banner.jpg"

# 2. Banner yaratish
curl -X POST http://localhost:4100/api/tenant-admin/banners \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "imageId": "IMAGE_ID",
    "linkType": "product",
    "linkId": "PRODUCT_ID",
    "title": "Test Banner"
  }'

# 3. Public endpoint
curl "http://localhost:4100/api/api/v1/store/banners?tenantId=TENANT_ID"
```

---

## 🎯 AI Promptlar

### To'liq Admin Panel (Copy-Paste)

```
[QUICK_PROMPTS.md → Prompt 1 dan copy qiling]
```

### Alohida Komponentlar

```
Banner Form:    [QUICK_PROMPTS.md → Prompt 4]
Banner Card:    [QUICK_PROMPTS.md → Prompt 5]
Image Uploader: [QUICK_PROMPTS.md → Prompt 6]
API Service:    [QUICK_PROMPTS.md → Prompt 2]
React Hooks:    [QUICK_PROMPTS.md → Prompt 3]
```

---

## 📖 Batafsil Qo'llanmalar

### Backend Texnik Dokumentatsiya
```bash
cat src/modules/banner/README.md
```
- API endpoints
- Request/Response formatlar
- Validation qoidalar
- Indexlar
- Xavfsizlik

### Frontend Implementation
```bash
cat ADMIN_PANEL_IMPLEMENTATION.md
```
- Component tuzilishi
- React code examples
- TypeScript types
- Testing checklist
- Deployment guide

### API Testing
```bash
cat API_TESTING_GUIDE.md
```
- Postman collection
- cURL examples
- JavaScript/Axios code
- Complete flow
- Error handling

### Quick Prompts
```bash
cat QUICK_PROMPTS.md
```
- Copy-paste AI prompts
- Single-prompt solution
- Component-specific prompts
- Minimal version

---

## 🔐 Xavfsizlik

- ✅ JWT authentication
- ✅ Tenant isolation (har bir dokon o'z bannerlari)
- ✅ Role-based access (TENANT_ADMIN)
- ✅ Input validation (Zod schemas)
- ✅ File size limits (60MB)
- ✅ MongoDB injection prevention
- ✅ CORS configured

---

## 🎨 Response Formatlari

### Product Banner Response
```json
{
  "_id": "banner123",
  "imageId": { "url": "/medias/img.jpg" },
  "linkType": "product",
  "linkId": "product456",
  "link": "/products/product456",        // ← Auto-generated
  "linkedProduct": {                     // ← Populated
    "title": "iPhone 15 Pro",
    "price": 1299
  },
  "title": "Special Offer",
  "isActive": true,
  "displayOrder": 1
}
```

### Category Banner Response
```json
{
  "_id": "banner456",
  "linkType": "category",
  "linkId": "category789",
  "link": "/categories/category789",     // ← Auto-generated
  "linkedCategory": {                    // ← Populated
    "name": "Smartphones"
  },
  "title": "New Arrivals"
}
```

---

## 📚 Tech Stack

### Backend
- NestJS 11
- MongoDB + Mongoose
- TypeScript
- JWT Authentication
- Swagger (OpenAPI)

### Frontend (Tavsiya)
- React 18 / Next.js 14
- TypeScript
- Tailwind CSS
- Shadcn/ui
- React Query
- React Hook Form + Zod
- Axios

---

## 🚀 Deployment

### Backend
```bash
npm run build
npm run start:prod
```

### Frontend
```bash
npm run build
# Deploy to Vercel/Netlify
```

---

## ✅ Checklist

### Backend
- [x] Banner schema created
- [x] CRUD endpoints working
- [x] Image upload integration
- [x] Product/Category populate
- [x] Auto link generation
- [x] Public API endpoint
- [x] Swagger documentation
- [x] TypeScript compilation
- [x] No errors

### Frontend (Sizning vazifangiz)
- [ ] Admin panel yaratildi
- [ ] Banner list ko'rsatiladi
- [ ] Create/Edit form ishlaydi
- [ ] Image upload ishlaydi
- [ ] Product/Category selector ishlaydi
- [ ] Toggle active ishlaydi
- [ ] Delete confirmation ishlaydi
- [ ] Responsive design
- [ ] Error handling
- [ ] Loading states

---

## 🆘 Yordam

### Backend Issues
- Swagger: http://localhost:4100/api-docs
- Logs: Console da server logs
- README: src/modules/banner/README.md

### Frontend Issues
- Promptlar: QUICK_PROMPTS.md
- Implementation: ADMIN_PANEL_IMPLEMENTATION.md
- Testing: API_TESTING_GUIDE.md

### API Testing Issues
- Postman guide: API_TESTING_GUIDE.md
- cURL examples: API_TESTING_GUIDE.md

---

## 📞 Keyingi Qadamlar

1. **Backend test qiling:**
   ```bash
   npm run start:dev
   # Swagger: http://localhost:4100/api-docs
   ```

2. **API test qiling:**
   - API_TESTING_GUIDE.md dan Postman collection
   - Barcha endpointlarni sinab ko'ring

3. **Frontend yarating:**
   - QUICK_PROMPTS.md dan prompt oling
   - AI ga bering yoki qo'lda yarating
   - ADMIN_PANEL_IMPLEMENTATION.md ga qarang

4. **Integration:**
   - Frontend + Backend ulansin
   - Test qiling
   - Production ga deploy qiling

---

## 🎉 Xulosa

**Backend tayyor va ishlamoqda!**

Sizga quyidagilar berildi:
1. ✅ To'liq ishlaydigan Banner Management backend
2. 📝 Frontend uchun to'liq promptlar
3. 🧪 API testing guide
4. 📚 Batafsil dokumentatsiya
5. 🚀 Quick start yo'riqnomalari

**Endi frontend yarating va ishlatishni boshlang!** 🚀

Savollar bo'lsa, dokumentatsiyalarni ko'ring yoki so'rang!
