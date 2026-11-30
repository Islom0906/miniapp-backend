# Implementation Plan: Ko'p tilli kontent, avtomatik tarjima va bazaviy migratsiya (Multilingual Content, Auto-Translation & Migrations)

**Branch**: `004-multilingual-auto-translation` | **Date**: 2026-10-31 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from [specs/004-multilingual-auto-translation/spec.md](spec.md)

## Summary

Loyiha bo'yicha ko'p tilli kontent (`uz` - asosiy, `ru`, `en`) boshqaruvini yo'lga qo'yish:
1. `Product` (jumladan `ProductOption`), `Category` (jumladan `CategoryFilter`) va `Banner` modellariga ko'p tilli maydonlarni qo'shish va bazadagi mavjud yozuvlarni xavfsiz `null` initsializatsiya bilan yangilovchi `migrate-mongo` migratsiyasini yaratish.
2. `google-translate-api-x` kutubxonasi yordamida admin panel uchun yagona markazlashgan paketli avtomatik tarjima endpointini (`POST /api/tenant-admin/translate`) ishlab chiqish.
3. Telegram Mini App (Storefront) o'qish endpointlarida (`products`, `categories`, `banners`) til parametrini (`?lang=uz|ru|en`) qabul qilib, MongoDB agregatsiya pipeline'lari orqali $\le 0.5\text{s}$ tezlikda universal maydon nomlari ostida ma'lumotlarni qaytarish, yetishmayotgan tarjimalar uchun o'zbek tiliga qaytish (fallback) hamda barcha tillar bo'yicha universal qidiruvni ta'minlash.

## Technical Context

**Language/Version**: TypeScript 5.x / Node.js 18+  
**Primary Dependencies**: NestJS 11, `@nestjs/mongoose`, Mongoose 9.x, `google-translate-api-x`, `class-validator`, `class-transformer`  
**Storage**: MongoDB + Mongoose, `migrate-mongo`  
**Testing**: Jest, TypeScript Compiler (`npm run build`), ESLint (`npm run lint`)  
**Target Platform**: Linux Server / Node.js Environment  
**Project Type**: Backend REST Web Service (Modular Monolith)  
**Performance Goals**: Storefront agregatsiya so'rovlari $\le 500\text{ms}$ (0.5s), Admin avtomatik tarjima javobi $\le 3\text{s}$  
**Constraints**: Telegram Mini App frontend kontraktlariga 100% moslik (maydon nomlarini o'zgartirmaslik); do'konlar (`tenantId`) izolyatsiyasi; mavjud ma'lumotlarni yo'qotmasdan xavfsiz migratsiya  
**Scale/Scope**: Multi-tenant do'konlar, minglab mahsulotlar, kategoriyalar, opsiyalar va bannerlar  

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **I. Modulli Arxitektura va Tizim Strukturasi**: Yangi tarjima imkoniyati alohida mustaqil modul (`src/modules/translate/`) sifatida shakllantiriladi va `app.module.ts` ga ulanadi. Mavjud `product`, `category`, `banner` modullari o'z strukturasi doirasida kengaytiriladi. (Status: PASS)
- **II. Multi-Tenancy va API Qatlamlari**: Storefront API (`/api/v1/store/...`) ochiq va tenant scope bilan ishlaydi; Admin Translate API (`/api/tenant-admin/translate`) esa Tenant Admin qatlamida xavfsiz guard bilan himoyalanadi. (Status: PASS)
- **III. Tip Xavfsizligi va Qat'iy Validatsiya**: Barcha kiruvchi so'rovlar (`TranslateRequestDto`, `LanguageQueryDto`) `class-validator` orqali to'liq tekshiriladi; Mongoose modellari `@Prop()` bilan tiplashtiriladi. (Status: PASS)
- **IV. O'zbek Tilida Muloqot va Hujjatlashtirish**: Hujjatlar (`plan.md`, `research.md`, `data-model.md`, `quickstart.md`, `contracts/*`) va izohlar to'liq o'zbek tilida yozildi. (Status: PASS)
- **V. Autentifikatsiya va Rollar Nazorati**: Admin tarjima endpointi `RolesGuard` va `JwtAuthGuard` orqali himoyalanadi (`tenant_admin`, `super_admin`). (Status: PASS)
- **VI. Tashqi Integratsiyalar**: `google-translate-api-x` integratsiyasi izolyatsiyalangan `TranslateService` ichida asinxron va xatoliklarni xavfsiz ushlagan holda bajariladi. (Status: PASS)

## Project Structure

### Documentation (this feature)

```text
specs/004-multilingual-auto-translation/
├── plan.md              # Ushbu reja hujjati (/speckit-plan natijasi)
├── research.md          # Phase 0 tadqiqot natijalari va texnik qarorlar
├── data-model.md        # Phase 1 ma'lumotlar modeli va sxemalar
├── quickstart.md        # Phase 1 tekshirish va ishga tushirish qo'llanmasi
├── checklists/          # Sifat nazorati varaqlari
│   └── requirements.md
├── contracts/           # Phase 1 API kontraktlari
│   ├── admin-translate-api.md
│   └── storefront-multilingual-api.md
└── tasks.md             # Phase 2 vazifalar ro'yxati (/speckit-tasks orqali)
```

### Source Code (repository root)

```text
migrations/
└── 20261031150000-add-multilingual-fields.js  # Bazadagi mavjud yozuvlarga yangi maydonlar qo'shish

src/
├── common/
│   ├── dto/
│   │   └── language-query.dto.ts              # ?lang=uz|ru|en validatsiyasi
│   └── utils/
│       └── multilingual-projection.util.ts    # MongoDB agregatsiya til proyeksiyalash helperi
├── modules/
│   ├── translate/                             # Yangi avtomatik tarjima moduli
│   │   ├── dto/
│   │   │   └── translate.dto.ts               # Tarjima so'rov va javob DTOlari
│   │   ├── translate.controller.ts            # POST /api/tenant-admin/translate
│   │   ├── translate.service.ts               # google-translate-api-x integratsiyasi
│   │   └── translate.module.ts
│   ├── product/
│   │   ├── schemas/product.schema.ts          # title_ru, title_en, text_ru, text_en, options ko'p tilli maydonlari
│   │   ├── dto/                               # create-product.dto, update-product.dto yangilanishlari
│   │   ├── product.service.ts                 # Agregatsiya proyeksiyasi va universal qidiruv
│   │   └── product-public.controller.ts       # ?lang parametrini qabul qilish
│   ├── category/
│   │   ├── schemas/category.schema.ts         # name_ru, name_en, filters ko'p tilli maydonlari
│   │   ├── dto/                               # create-category.dto, update-category.dto yangilanishlari
│   │   ├── category.service.ts                # Agregatsiya proyeksiyasi
│   │   └── category-public.controller.ts      # ?lang parametrini qabul qilish
│   └── banner/
│       ├── schemas/banner.schema.ts           # title_ru, title_en, description_ru, description_en maydonlari
│       ├── dto/                               # create-banner.dto, update-banner.dto yangilanishlari
│       ├── banner.service.ts                  # Agregatsiya proyeksiyasi
│       └── banner-public.controller.ts        # ?lang parametrini qabul qilish
```

**Structure Decision**: Modulli monolit (Modular Monolith) arxitekturasi tanlandi. Tarjima qilish uchun alohida mustaqil modul (`src/modules/translate/`) yaratiladi, mavjud modullar (`product`, `category`, `banner`) esa o'z ichida ko'p tilli maydonlar va agregatsiya yordamchi utiliti bilan boyitiladi.

## Complexity Tracking

> **Constitution Check bo'yicha hech qanday qonunbuzarlik yoki istisno mavjud emas. Barcha qoidalar to'liq bajarildi.**
