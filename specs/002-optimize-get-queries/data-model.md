# Phase 1: Ma'lumotlar Modeli va Indekslar (Data Model & Indexes)

**Loyiha**: `002-optimize-get-queries` | **Sana**: 2026-10-02

Ushbu hujjat optimallashtirish uchun talab qilinadigan Mongoose sxemalari, maydonlar va kompozit indekslar arxitekturasini belgilaydi.

---

## 1. Indekslar Xaritasi (Index Architecture Matrix)

| Kolleksiya (Collection) | Indeks Tarkibi (Index Keys) | Turi | Asosiy Maqsad (Query Scope) |
|-------------------------|-----------------------------|------|-----------------------------|
| **Product** | `{ tenantId: 1, isDeleted: 1, createdAt: -1 }` | Compound | Do'kon mahsulotlarini sana bo'yicha saralab olish |
| **Product** | `{ tenantId: 1, isDeleted: 1, categoryId: 1, price: 1 }` | Compound | Kategoriya va narx bo'yicha filtrlash |
| **Product** | `{ tenantId: 1, isDeleted: 1, title: 1 }` | Compound | Nom bo'yicha qidirish va tartiblash |
| **Product** | `{ imageIds: 1 }` | Single (Multikey) | `$lookup` orqali rasmlarni ulash |
| **Order** | `{ tenantId: 1, isDeleted: 1, createdAt: -1 }` | Compound | Admin paneli buyurtmalar ro'yxati |
| **Order** | `{ tenantId: 1, isDeleted: 1, status: 1, createdAt: -1 }` | Compound | Buyurtmalarni holati bo'yicha filtrlash |
| **Order** | `{ clientId: 1, isDeleted: 1, createdAt: -1 }` | Compound | Mijozning buyurtmalar tarixi |
| **Order** | `{ 'items.productId': 1 }` | Multikey | Mahsulot bo'yicha sotuv tahlili va lookup |
| **Category** | `{ tenantId: 1, isDeleted: 1, displayOrder: 1 }` | Compound | Tartiblangan kategoriyalar ro'yxati |
| **Category** | `{ tenantId: 1, isDeleted: 1, parentId: 1 }` | Compound | Ichki kategoriyalar bo'yicha filtrlash |
| **Category** | `{ image: 1 }` | Single | Rasm ma'lumotlarini lookup qilish |
| **Client** | `{ tenantId: 1, isDeleted: 1, createdAt: -1 }` | Compound | Mijozlar ro'yxati |
| **Client** | `{ favorites: 1 }` | Multikey | Saralangan mahsulotlar bog'lanishi |
| **Banner** | `{ tenantId: 1, isActive: 1, displayOrder: 1 }` | Compound | Faol bannerlar ro'yxati |
| **Banner** | `{ imageId: 1 }` | Single | Banner rasmini lookup qilish |
| **Comment** | `{ productId: 1, isDeleted: 1, isApproved: 1, createdAt: -1 }` | Compound | Mahsulot sharhlari ro'yxati |

---

## 2. Aggregation Pipeline Namunalari (Sample Pipelines)

### A. Product Search & Filter Pipeline
```javascript
[
  {
    $match: {
      tenantId: new Types.ObjectId(tenantId),
      isDeleted: { $ne: true },
      ...(categoryId ? { categoryId: new Types.ObjectId(categoryId) } : {}),
      ...(search ? { title: { $regex: search, $options: 'i' } } : {}),
      ...(minPrice || maxPrice ? { price: { ...(minPrice ? { $gte: minPrice } : {}), ...(maxPrice ? { $lte: maxPrice } : {}) } } : {})
    }
  },
  {
    $facet: {
      data: [
        { $sort: { createdAt: -1 } },
        { $skip: (page - 1) * limit },
        { $limit: limit },
        {
          $lookup: {
            from: 'files',
            localField: 'imageIds',
            foreignField: '_id',
            as: 'imageIds'
          }
        },
        {
          $project: {
            variants: 0,
            characteristics: 0,
            options: 0
          }
        }
      ],
      totalCount: [{ $count: 'total' }]
    }
  }
]
```

### B. Order Details & History Pipeline
```javascript
[
  {
    $match: {
      _id: new Types.ObjectId(orderId),
      isDeleted: { $ne: true }
    }
  },
  {
    $lookup: {
      from: 'clients',
      localField: 'clientId',
      foreignField: '_id',
      as: 'clientId'
    }
  },
  { $unwind: { path: '$clientId', preserveNullAndEmptyArrays: true } },
  {
    $lookup: {
      from: 'products',
      localField: 'items.productId',
      foreignField: '_id',
      as: 'productsData'
    }
  }
]
```
