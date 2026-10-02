# Phase 0: Texnik Tadqiqot va Qarorlar (Research & Decisions)

**Loyiha**: `002-optimize-get-queries` | **Sana**: 2026-10-02

Ushbu hujjat GET va GET by ID so'rovlarini optimallashtirish, MongoDB Aggregation quvurlari va ma'lumotlar bazasi indekslarini loyihalash bo'yicha qabul qilingan texnik qarorlarni jamlaydi.

---

## 1. MongoDB Aggregation vs Multiple Queries / Populate

- **Qaror**: Barcha ko'p jadvalli bog'lanishlar (masalan, `order -> client -> product -> images`, `product -> category + images`, `category -> productCount + image`) va sahifalash so'rovlarini Mongoose `.populate()` o'rniga yagona MongoDB Aggregation Pipeline (`$match`, `$lookup`, `$project`, `$facet`) orqali bajarish.
- **Asoslash**: Mongoose `.populate()` JavaScript qatlamida bir nechta ketma-ket (N+1) so'rovlar yuboradi va og'ir Mongoose Model instansiyalarini yaratadi. MongoDB Aggregation esa barcha bog'lash va hisoblashlarni ma'lumotlar bazasi serverining o'zida C++ dvijogida bajaradi va natijani to'g'ridan-to'g'ri tayyor BSON/JSON shaklida qaytaradi. Bu javob vaqtini 60-80% ga qisqartiradi.
- **Ko'rib chiqilgan muqobillar**:
  - *Oddiy `.lean()` bilan `.populate()`*: Kichik jadvallar uchun foydali bo'lsa-da, N+1 so'rovlar sonini kamaytirmaydi.
  - *Redis In-Memory Kesh*: Doimiy o'zgarib turuvchi buyurtmalar va zaxiralar uchun kesh invalidatsiyasi murakkablik tug'diradi. Foydalanuvchi talabiga ko'ra qo'shimcha kesh qatlamisiz faqat DB darajasida optimallashtirish tanlandi.

---

## 2. Multi-Tenant Kompozit Indekslar (Compound Indexes)

- **Qaror**: Har bir kolleksiyada eng ko'p bajariladigan filtr va saralashlar uchun `tenantId` birinchi kalit bo'lgan kompozit indekslar yaratish:
  - `Product`: `{ tenantId: 1, isDeleted: 1, createdAt: -1 }`, `{ tenantId: 1, isDeleted: 1, categoryId: 1, inStock: 1, price: 1 }`, `{ tenantId: 1, isDeleted: 1, title: 1 }`
  - `Order`: `{ tenantId: 1, isDeleted: 1, createdAt: -1 }`, `{ tenantId: 1, isDeleted: 1, status: 1, createdAt: -1 }`, `{ clientId: 1, isDeleted: 1, createdAt: -1 }`
  - `Category`: `{ tenantId: 1, isDeleted: 1, displayOrder: 1 }`
  - `Client`: `{ tenantId: 1, isDeleted: 1, createdAt: -1 }`
  - `Banner`: `{ tenantId: 1, isActive: 1, displayOrder: 1 }`
- **Asoslash**: MongoDB da `tenantId` bo'yicha dastlabki filtr kolleksiyadagi barcha boshqa do'konlar ma'lumotlarini darhol chetlab o'tishga imkon beradi (`IXSCAN`). Keyingi saralash (`createdAt: -1`) yoki qo'shimcha filtrlar (`status`, `categoryId`) xotirada saralash (in-memory sort) xarajatlarini butunlay yo'qotadi.
- **Ko'rib chiqilgan muqobillar**:
  - *Faqat alohida (single) indekslar*: MongoDB index intersection ishlatishi mumkin, ammo kompozit indeksga nisbatan 3-5 barobar sekinroq ishlaydi.

---

## 3. Matnli Qidiruv (Search) va Prefix / Substring Moslashuvi

- **Qaror**: Qidiruvda foydalanuvchilar qisqa so'zlar ("sam" -> "Samsung") yozganda ham to'g'ri ishlashi uchun, `tenantId` + `isDeleted` + `title` bo'yicha indekslangan `$match` bilan optimallashtirilgan `regex` (yoki prefix) qidiruvini saqlash.
- **Asoslash**: MongoDB `$text` indeksi faqat to'liq so'zlar (stemming) bo'yicha ishlaydi va "sam" yozganda "Samsung"ni topa olmaydi. `tenantId` bo'yicha kompozit indeks mavjud bo'lganda, `regex` faqat bitta tenantning chegaralangan mahsulotlari ustida bajariladi va bir necha millisekundda yakunlanadi.
- **Ko'rib chiqilgan muqobillar**:
  - *Faqat MongoDB Text Index*: Qisman so'zlar topilmay qoladi va qidiruv sifati pasayadi (rad etildi).

---

## 4. Sahifalash va Umumiy Soni (Pagination with $facet)

- **Qaror**: Ro'yxat so'rovlarida `find().skip().limit()` va alohida `countDocuments()` o'rniga yagona agregatsiya quvurida `$facet` qo'llash:
  ```javascript
  {
    $facet: {
      data: [{ $skip: skip }, { $limit: limit }, ...lookups, ...projections],
      totalCount: [{ $count: 'total' }]
    }
  }
  ```
- **Asoslash**: Tarmoqdagi 2 ta alohida so'rov o'rniga 1 ta so'rov orqali ma'lumotlar va umumiy soni bir vaqtda qaytariladi.
