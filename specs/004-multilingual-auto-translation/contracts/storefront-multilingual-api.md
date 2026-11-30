# API Kontrakti: Storefront Ko'p Tilli O'qish API (Storefront Multilingual API)

Ushbu kontrakt Telegram Mini App storefront endpointlari uchun til parametri (`?lang=uz|ru|en`) qabul qilish va maydonlarni universal nomlar ostida qaytarish qoidalarini belgilaydi.

## Umumiy Qoidalar

1. Barcha ochiq (Storefront) o'qish endpointlari ixtiyoriy `lang` query parametrini qabul qiladi:
   - `?lang=uz` (sukut bo'yicha)
   - `?lang=ru`
   - `?lang=en`
2. Qaytadigan JSON strukturasi frontend uchun **100% o'zgarmas** bo'lib qoladi. Masalan, mahsulot uchun javobda `title_ru` yoki `text_en` kabi alohida maydonlar **bo'lmaydi**. So'ralgan til qiymati to'g'ridan-to'g'ri `title` va `text` kalitiga joylashtiriladi.
3. Agar so'ralgan til bo'yicha tarjima `null` yoki bo'sh bo'lsa, tizim avtomatik ravishda o'zbekcha (`uz`) qiymatni qaytaradi (Fallback).

---

## 1. Mahsulotlar Ro'yxati (Products List)

- **URL**: `/api/v1/store/products`
- **Metod**: `GET`
- **Query Parametrlari**:
  - `tenantId` (string, majburiy): Do'kon ID si
  - `lang` (string, ixtiyoriy, default: `uz`): Tanlangan til (`uz`, `ru`, `en`)
  - `search` (string, ixtiyoriy): Qidiruv so'zi (barcha tillar bo'yicha universal qidiradi)
  - `categoryId`, `minPrice`, `maxPrice`, `page`, `limit` va boshqalar.

### Namuna So'rov:
`GET /api/v1/store/products?tenantId=64f1a2b3c4d5e6f7a8b9c0d1&lang=ru&search=kurtka`

### Muvaffaqiyatli Javob (200 OK):
```json
{
  "products": [
    {
      "id": "67234981a1b2c3d4e5f6a7b8",
      "tenantId": "64f1a2b3c4d5e6f7a8b9c0d1",
      "categoryId": "67234900a1b2c3d4e5f6a7b7",
      "title": "Мужская зимняя куртка",
      "text": "Теплая и ветрозащитная куртка",
      "price": 450000,
      "options": [
        {
          "name": "Цвет",
          "values": ["Черный", "Белый"]
        }
      ],
      "inStock": true,
      "imageIds": ["67234901a1b2c3d4e5f6a7b9"]
    }
  ],
  "total": 1,
  "page": 1,
  "limit": 10
}
```

---

## 2. Kategoriyalar Ro'yxati (Categories List)

- **URL**: `/api/v1/store/categories`
- **Metod**: `GET`
- **Query Parametrlari**:
  - `tenantId` (string, majburiy): Do'kon ID si
  - `lang` (string, ixtiyoriy, default: `uz`): Tanlangan til (`uz`, `ru`, `en`)
  - `includeProductCount` (boolean, ixtiyoriy): Mahsulotlar soni

### Namuna So'rov:
`GET /api/v1/store/categories?tenantId=64f1a2b3c4d5e6f7a8b9c0d1&lang=en`

### Muvaffaqiyatli Javob (200 OK):
```json
[
  {
    "id": "67234900a1b2c3d4e5f6a7b7",
    "name": "Winter Clothes",
    "filters": [
      {
        "key": "Color",
        "values": ["Black", "White"]
      }
    ],
    "image": "67234901a1b2c3d4e5f6a7b9",
    "productCount": 24
  }
]
```

---

## 3. Bannerlar Ro'yxati (Active Banners)

- **URL**: `/api/v1/store/banners`
- **Metod**: `GET`
- **Query Parametrlari**:
  - `tenantId` (string, majburiy): Do'kon ID si
  - `lang` (string, ixtiyoriy, default: `uz`): Tanlangan til (`uz`, `ru`, `en`)

### Namuna So'rov:
`GET /api/v1/store/banners?tenantId=64f1a2b3c4d5e6f7a8b9c0d1&lang=ru`

### Muvaffaqiyatli Javob (200 OK):
```json
[
  {
    "id": "67234955a1b2c3d4e5f6a7bc",
    "imageId": "67234901a1b2c3d4e5f6a7b9",
    "linkType": "category",
    "linkId": "67234900a1b2c3d4e5f6a7b7",
    "title": "Зимняя распродажа",
    "description": "Скидки до 50% на все товары",
    "isActive": true,
    "displayOrder": 1
  }
]
```
