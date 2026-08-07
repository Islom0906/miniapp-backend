# Banner Management System

Banner tizimi har bir dokon egasi uchun rasm bilan bannerlar yaratish va ularni mahsulotlar yoki kategoriyalarga bog'lash imkonini beradi.

## Xususiyatlar

- ✅ Har bir dokon uchun ko'p bannerlar
- ✅ Rasmli bannerlar (File upload tizimi orqali)
- ✅ Product yoki Category ga link berish
- ✅ Banner tartibini boshqarish (displayOrder)
- ✅ Banner aktiv/inaktiv qilish
- ✅ Tenant-scope authentication
- ✅ Public API foydalanuvchilar uchun
- ✅ Swagger documentation

## Database Schema

```typescript
{
  tenantId: ObjectId,          // Do'kon ID
  imageId: ObjectId,           // Yuklangan rasm ID
  linkType: 'product' | 'category',  // Link turi
  linkId: ObjectId,            // Product yoki Category ID
  title?: string,              // Banner sarlavhasi (ixtiyoriy)
  description?: string,        // Banner tavsifi (ixtiyoriy)
  isActive: boolean,           // Banner aktiv/inaktiv
  displayOrder: number,        // Ko'rsatish tartibi (pastdan yuqoriga)
  createdAt: Date,
  updatedAt: Date
}
```

## API Endpoints

### 1. Tenant Admin Endpoints (Authentication kerak)

**Base URL:** `/api/tenant-admin/banners`

**Headers:**
```
Authorization: Bearer <JWT_TOKEN>
```

#### 1.1 Banner yaratish
```http
POST /api/tenant-admin/banners
Content-Type: application/json

{
  "imageId": "507f1f77bcf86cd799439011",
  "linkType": "product",
  "linkId": "507f1f77bcf86cd799439012",
  "title": "Summer Sale",
  "description": "50% chegirma",
  "isActive": true,
  "displayOrder": 1
}
```

**Response:**
```json
{
  "_id": "507f1f77bcf86cd799439013",
  "tenantId": "507f1f77bcf86cd799439010",
  "imageId": {
    "_id": "507f1f77bcf86cd799439011",
    "url": "/medias/abc-123.jpg",
    "name": "banner.jpg",
    "storedName": "abc-123.jpg"
  },
  "linkType": "product",
  "linkId": "507f1f77bcf86cd799439012",
  "title": "Summer Sale",
  "description": "50% chegirma",
  "isActive": true,
  "displayOrder": 1,
  "createdAt": "2024-01-15T10:00:00.000Z",
  "updatedAt": "2024-01-15T10:00:00.000Z"
}
```

#### 1.2 Barcha bannerlarni olish
```http
GET /api/tenant-admin/banners
```

**Response:** Banner array (yuqoridagi formatda)

#### 1.3 Faqat aktiv bannerlarni olish
```http
GET /api/tenant-admin/banners/active
```

#### 1.4 Bitta bannerni olish
```http
GET /api/tenant-admin/banners/:id
```

#### 1.5 Bannerni yangilash
```http
PATCH /api/tenant-admin/banners/:id
Content-Type: application/json

{
  "title": "Winter Collection",
  "isActive": false
}
```

#### 1.6 Bannerni o'chirish
```http
DELETE /api/tenant-admin/banners/:id
```

#### 1.7 Banner active statusni o'zgartirish
```http
PATCH /api/tenant-admin/banners/:id/toggle-active
```

**Response:**
```json
{
  "_id": "507f1f77bcf86cd799439013",
  "isActive": false,
  ...
}
```

#### 1.8 Banner tartibini o'zgartirish
```http
PATCH /api/tenant-admin/banners/:id/reorder
Content-Type: application/json

{
  "displayOrder": 5
}
```

---

### 2. Public Endpoints (Authentication yo'q)

**Base URL:** `/api/api/v1/store/banners`

#### 2.1 Do'konning aktiv bannerlarini olish
```http
GET /api/api/v1/store/banners?tenantId=507f1f77bcf86cd799439010
```

**Response:**
```json
[
  {
    "_id": "507f1f77bcf86cd799439013",
    "tenantId": "507f1f77bcf86cd799439010",
    "imageId": {
      "_id": "507f1f77bcf86cd799439011",
      "url": "/medias/abc-123.jpg",
      "name": "banner.jpg"
    },
    "linkType": "product",
    "linkId": "507f1f77bcf86cd799439012",
    "title": "Summer Sale",
    "displayOrder": 1,
    "isActive": true
  }
]
```

---

## Foydalanish ketma-ketligi

### 1. Rasm yuklash
```http
POST /api/file/medias
Content-Type: multipart/form-data
Authorization: Bearer <JWT_TOKEN>

FormData: media=<image_file>
```

Response:
```json
[
  {
    "_id": "507f1f77bcf86cd799439011",
    "url": "/medias/abc-123.jpg",
    "name": "banner.jpg",
    "storedName": "abc-123.jpg"
  }
]
```

### 2. Banner yaratish
Yuklangan rasmning `_id` ni olib, banner yarating:

```http
POST /api/tenant-admin/banners
{
  "imageId": "507f1f77bcf86cd799439011",  // Yuklangan rasm ID
  "linkType": "product",                   // yoki "category"
  "linkId": "<product_or_category_id>",
  "title": "Banner nomi",
  "displayOrder": 1
}
```

### 3. Frontend da ko'rsatish

```javascript
// 1. Bannerlarni olish
const response = await fetch('/api/api/v1/store/banners?tenantId=TENANT_ID');
const banners = await response.json();

// 2. Banner bosilganda
banners.forEach(banner => {
  if (banner.linkType === 'product') {
    // Product inner page ga o'tish
    navigate(`/products/${banner.linkId}`);
  } else if (banner.linkType === 'category') {
    // Category bo'yicha filter qilish
    navigate(`/products?categoryId=${banner.linkId}`);
  }
});
```

---

## Validation Rules

### CreateBannerDto
- `imageId`: **required**, valid MongoDB ObjectId
- `linkType`: **required**, enum: ['product', 'category']
- `linkId`: **required**, valid MongoDB ObjectId
- `title`: optional, string
- `description`: optional, string
- `isActive`: optional, boolean, default: `true`
- `displayOrder`: optional, number, default: `0`

### UpdateBannerDto
- Barcha fieldlar optional
- Valid qiymatlar yuqoridagi qoidalarga mos bo'lishi kerak

---

## Indexlar

Tizim quyidagi indexlarni ishlatadi:

1. `{ tenantId: 1, isActive: 1, displayOrder: 1 }` - Aktiv bannerlarni tezkor olish
2. `{ tenantId: 1, linkType: 1, linkId: 1 }` - Link bo'yicha qidirish

---

## Error Handling

### 400 Bad Request
- Invalid ObjectId
- Missing required fields

### 404 Not Found
- Banner topilmadi

### 401 Unauthorized
- JWT token yo'q yoki noto'g'ri (faqat admin endpoints)

---

## Swagger Documentation

Barcha endpointlar Swagger da hujjatlashtirilgan:

```
http://localhost:4100/api-docs
```

Swagger da:
- **Banners - Tenant Admin** - Admin endpointlar
- **Banners - Public** - Public endpointlar

---

## Xavfsizlik

1. **Tenant Isolation**: Har bir banner faqat o'z tenantiga tegishli
2. **Authentication**: Admin endpointlar JWT authentication talab qiladi
3. **Authorization**: Faqat TENANT_ADMIN rollari banner yarata oladi
4. **Validation**: Barcha input ma'lumotlar validate qilinadi
5. **TenantScopeGuard**: Avtomatik tenantId inject qiladi va boshqa tenantga kirish oldini oladi

---

## Misollar

### Frontend Integration (React)

```typescript
// Banner Carousel Component
import { useState, useEffect } from 'react';

interface Banner {
  _id: string;
  imageId: { url: string };
  linkType: 'product' | 'category';
  linkId: string;
  title?: string;
}

function BannerCarousel({ tenantId }: { tenantId: string }) {
  const [banners, setBanners] = useState<Banner[]>([]);

  useEffect(() => {
    fetch(`/api/api/v1/store/banners?tenantId=${tenantId}`)
      .then(res => res.json())
      .then(data => setBanners(data));
  }, [tenantId]);

  const handleBannerClick = (banner: Banner) => {
    if (banner.linkType === 'product') {
      window.location.href = `/products/${banner.linkId}`;
    } else {
      window.location.href = `/products?categoryId=${banner.linkId}`;
    }
  };

  return (
    <div className="banner-carousel">
      {banners.map(banner => (
        <div
          key={banner._id}
          onClick={() => handleBannerClick(banner)}
          style={{ cursor: 'pointer' }}
        >
          <img src={banner.imageId.url} alt={banner.title} />
          {banner.title && <h3>{banner.title}</h3>}
        </div>
      ))}
    </div>
  );
}
```

### Admin Panel (Banner yaratish)

```typescript
async function createBanner(formData: FormData) {
  // 1. Rasmni yuklash
  const uploadResponse = await fetch('/api/file/medias', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`
    },
    body: formData
  });
  const [uploadedFile] = await uploadResponse.json();

  // 2. Banner yaratish
  const bannerData = {
    imageId: uploadedFile._id,
    linkType: 'product', // yoki 'category'
    linkId: selectedProductId,
    title: 'My Banner',
    displayOrder: 1
  };

  const createResponse = await fetch('/api/tenant-admin/banners', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(bannerData)
  });

  return createResponse.json();
}
```

---

## Testing

Server ishga tushirish:
```bash
npm run start:dev
```

Swagger ochish:
```
http://localhost:4100/api-docs
```

Postman collection importlash mumkin yoki Swagger UI dan to'g'ridan-to'g'ri test qilish mumkin.
