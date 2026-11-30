# Phase 1 Data Model: Ko'p tilli modellar va sxemalar

Ushbu hujjat ko'p tilli kontent tizimi uchun ma'lumotlar bazasi sxemalari, DTOlar, yangilangan modellar va indekslarni belgilaydi.

## 1. Mongoose Sxemalari (Mongoose Schemas)

### 1.1 Product Modeli (`ProductSchema`)

**Fayl**: `src/modules/product/schemas/product.schema.ts`

```typescript
// ProductOption kichik sxemasi
export class ProductOption {
  @Prop({ required: true })
  name: string; // uz (asosiy)

  @Prop({ type: String, required: false, default: null })
  name_ru?: string;

  @Prop({ type: String, required: false, default: null })
  name_en?: string;

  @Prop({ type: [String], default: [] })
  values: string[]; // uz (asosiy)

  @Prop({ type: [String], default: [], required: false })
  values_ru?: string[];

  @Prop({ type: [String], default: [], required: false })
  values_en?: string[];
}

// Asosiy Product sxemasi
export class Product {
  @Prop({ type: Types.ObjectId, ref: 'Tenant', required: true, index: true })
  tenantId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Category', required: true, index: true })
  categoryId: Types.ObjectId;

  @Prop({ required: true })
  title: string; // uz (asosiy, majburiy)

  @Prop({ type: String, required: false, default: null })
  title_ru?: string;

  @Prop({ type: String, required: false, default: null })
  title_en?: string;

  @Prop({ required: false })
  text?: string; // uz tavsif

  @Prop({ type: String, required: false, default: null })
  text_ru?: string;

  @Prop({ type: String, required: false, default: null })
  text_en?: string;

  @Prop({ type: [ProductOptionSchema], default: [] })
  options?: ProductOption[];

  // Boshqa mavjud maydonlar: price, cost_price, discount_price, imageIds, variants, isDeleted va h.k.
}
```

**Indekslar**:
- `ProductSchema.index({ tenantId: 1, isDeleted: 1, inStock: 1 });`
- `ProductSchema.index({ tenantId: 1, title: 'text', title_ru: 'text', title_en: 'text' });` yoki regex qidiruv uchun kompozit indekslar.

---

### 1.2 Category Modeli (`CategorySchema`)

**Fayl**: `src/modules/category/schemas/category.schema.ts`

```typescript
// CategoryFilter kichik sxemasi
export class CategoryFilter {
  @Prop({ required: true })
  key: string; // uz (asosiy)

  @Prop({ type: String, required: false, default: null })
  key_ru?: string;

  @Prop({ type: String, required: false, default: null })
  key_en?: string;

  @Prop({ type: [String], default: [] })
  values: string[]; // uz (asosiy)

  @Prop({ type: [String], default: [], required: false })
  values_ru?: string[];

  @Prop({ type: [String], default: [], required: false })
  values_en?: string[];
}

// Asosiy Category sxemasi
export class Category {
  @Prop({ type: Types.ObjectId, ref: 'Tenant', required: true, index: true })
  tenantId: Types.ObjectId;

  @Prop({ required: true })
  name: string; // uz (asosiy, majburiy)

  @Prop({ type: String, required: false, default: null })
  name_ru?: string;

  @Prop({ type: String, required: false, default: null })
  name_en?: string;

  @Prop({ type: [CategoryFilter], default: [] })
  filters: CategoryFilter[];

  // Boshqa mavjud maydonlar: image, isDeleted, createdAt va h.k.
}
```

---

### 1.3 Banner Modeli (`BannerSchema`)

**Fayl**: `src/modules/banner/schemas/banner.schema.ts`

```typescript
export class Banner {
  @Prop({ type: Types.ObjectId, ref: 'Tenant', required: true, index: true })
  tenantId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'File', required: true })
  imageId: Types.ObjectId;

  @Prop({ type: String, enum: ['product', 'category'], required: true })
  linkType: 'product' | 'category';

  @Prop({ type: Types.ObjectId, required: true })
  linkId: Types.ObjectId;

  @Prop({ type: String, required: false })
  title?: string; // uz (asosiy)

  @Prop({ type: String, required: false, default: null })
  title_ru?: string;

  @Prop({ type: String, required: false, default: null })
  title_en?: string;

  @Prop({ type: String, required: false })
  description?: string; // uz (asosiy)

  @Prop({ type: String, required: false, default: null })
  description_ru?: string;

  @Prop({ type: String, required: false, default: null })
  description_en?: string;

  @Prop({ type: Boolean, default: true })
  isActive: boolean;

  @Prop({ type: Number, default: 0 })
  displayOrder: number;

  @Prop({ type: Boolean, default: false, index: true })
  isDeleted?: boolean;
}
```

---

## 2. DTOlar va Validatsiya Qoidalari (DTOs & Validation)

### 2.1 Paket Tarjima DTO (`src/modules/translate/dto/translate.dto.ts`)

```typescript
import { IsNotEmpty, IsObject, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class TranslateRequestDto {
  @ApiProperty({
    description: 'Tarjima qilinadigan maydonlar (oddiy matnlar yoki matnlar massivi)',
    example: {
      title: 'Erkaklar koftasi',
      text: 'Paxtali sifatli kofta',
      option_names: ['Rang', 'O\'lcham'],
    },
  })
  @IsObject()
  @IsNotEmpty()
  texts: Record<string, string | string[]>;
}

export class TranslateResponseDto {
  @ApiProperty({
    description: 'Rus tilidagi tarjimalar to\'plami',
    example: {
      title: 'Мужская кофта',
      text: 'Качественная хлопковая кофта',
      option_names: ['Цвет', 'Размер'],
    },
  })
  ru: Record<string, string | string[]>;

  @ApiProperty({
    description: 'Ingliz tilidagi tarjimalar to\'plami',
    example: {
      title: 'Men\'s sweater',
      text: 'High quality cotton sweater',
      option_names: ['Color', 'Size'],
    },
  })
  en: Record<string, string | string[]>;
}
```

### 2.2 Til So'rov Parametri DTO (`src/common/dto/language-query.dto.ts`)

```typescript
import { IsIn, IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class LanguageQueryDto {
  @ApiPropertyOptional({
    description: 'Mijoz so\'ragan til kodi',
    enum: ['uz', 'ru', 'en'],
    default: 'uz',
  })
  @IsOptional()
  @IsString()
  @IsIn(['uz', 'ru', 'en'])
  lang?: 'uz' | 'ru' | 'en' = 'uz';
}
```

---

## 3. Ma'lumotlar Bazasi Migratsiyasi

**Fayl**: `migrations/20261031150000-add-multilingual-fields.js`

- `products` to'plami: `title_ru`, `title_en`, `text_ru`, `text_en` null bilan qo'shiladi.
- `categories` to'plami: `name_ru`, `name_en` null bilan qo'shiladi.
- `banners` to'plami: `title_ru`, `title_en`, `description_ru`, `description_en` null bilan qo'shiladi.
- Operatsiyalar xavfsiz va idempotent (`$exists: false` filtri bilan).
