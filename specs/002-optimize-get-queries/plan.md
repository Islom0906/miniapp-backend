# Implementation Plan: GET va GET by ID So'rovlarini Optimallashtirish

**Branch**: `002-optimize-get-queries` | **Date**: 2026-10-02 | **Spec**: [`specs/002-optimize-get-queries/spec.md`](file:///home/islom/WebstormProjects/miniapp-backend/specs/002-optimize-get-queries/spec.md)

**Input**: Feature specification from [`specs/002-optimize-get-queries/spec.md`](file:///home/islom/WebstormProjects/miniapp-backend/specs/002-optimize-get-queries/spec.md)

## Summary

Loyiha doirasidagi barcha o'qish (GET va GET by ID) so'rovlarini audit qilish, ketma-ket/N+1 `.populate()` chaqiruvlarini yo'qotib, ularni yagona va tezkor MongoDB Aggregation Pipeline (`$match`, `$lookup`, `$project`, `$facet`) hamda ko'p do'konli (multi-tenant) kompozit indekslar bilan almashtirish. Barcha so'rovlar o'rtacha $\le 500\text{ms}$ (maksimal $1.0\text{s}$) ichida bajarilishi ta'minlanadi.

## Technical Context

**Language/Version**: TypeScript 5.x / Node.js 18+  
**Primary Dependencies**: NestJS 11, `@nestjs/mongoose`, Mongoose 9.x  
**Storage**: MongoDB (Mongoose Schema & Models)  
**Testing**: Jest, ESLint, TypeScript Compiler (`npm run build`, `npm run lint`)  
**Target Platform**: Linux Server / Node.js Environment  
**Project Type**: Backend REST Web Service (Modular Monolith)  
**Performance Goals**: Standart GET/GET by ID so'rovlar $\le 500\text{ms}$, Dashboard/og'ir so'rovlar $\le 1000\text{ms}$  
**Constraints**: API response kontraktlari 100% o'zgarmasligi shart; `tenantId` izolyatsiyasi to'liq saqlanishi shart; qo'shimcha kesh qatlami kiritilmaydi (faqat DB darajasida optimallashtirish)  
**Scale/Scope**: Multi-tenant do'konlar, minglab mahsulotlar va buyurtmalar  

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **I. Modulli Arxitektura**: Barcha o'zgarishlar mavjud modullar (`src/modules/*`) ichida qat'iy saqlanadi. (Status: PASS)
- **II. Multi-Tenancy va API Qatlamlari**: Barcha agregatsiya so'rovlarida birinchi bosqichda `$match: { tenantId }` orqali do'kon izolyatsiyasi ta'minlanadi. (Status: PASS)
- **III. Tip Xavfsizligi va Validatsiya**: DTO va Mongoose hujjat interfeyslari to'liq tiplashtiriladi. (Status: PASS)
- **IV. O'zbek Tilida Muloqot va Hujjatlashtirish**: Hujjatlar va izohlar o'zbek tilida yuritiladi. (Status: PASS)
- **V. Autentifikatsiya va Rollar**: Rollar va guard'lar buzilmaydi. (Status: PASS)
- **VI. Tashqi Integratsiyalar va Media**: File va Media bog'lanishlari `$lookup` orqali xavfsiz olinadi. (Status: PASS)

## Project Structure

### Documentation (this feature)

```text
specs/002-optimize-get-queries/
├── plan.md              # Ushbu reja hujjati
├── research.md          # Phase 0 tadqiqot natijalari va texnik qarorlar
├── data-model.md        # Phase 1 ma'lumotlar modeli va indekslar arxitekturasi
├── quickstart.md        # Phase 1 tekshirish va ishga tushirish qo'llanmasi
├── checklists/          # Sifat nazorati varaqlari
│   └── requirements.md
├── contracts/           # Phase 1 API kontraktlari
│   └── read-api-contract.md
└── tasks.md             # Phase 2 vazifalar ro'yxati (/speckit-tasks orqali)
```

### Source Code (repository root)

```text
src/
├── modules/
│   ├── product/
│   │   ├── schemas/product.schema.ts        # Compound indexes
│   │   ├── product.service.ts               # Aggregation search, findOne, findAllByTenant
│   │   └── product-public.controller.ts
│   ├── order/
│   │   ├── schemas/order.schema.ts          # Order lookup indexes
│   │   ├── order.service.ts                 # Aggregation for orders list, client orders, findOne
│   │   └── order.controller.ts
│   ├── category/
│   │   ├── schemas/category.schema.ts       # Category indexes
│   │   ├── category.service.ts              # Unified category + productCount aggregation
│   │   └── category-public.controller.ts
│   ├── client/
│   │   ├── schemas/client.schema.ts         # Client indexes
│   │   ├── client.service.ts                # Client queries with lean aggregation
│   │   └── client-admin.controller.ts
│   ├── dashboard/
│   │   ├── dashboard.service.ts             # Parallelized stats aggregations & $facet
│   │   └── dashboard.controller.ts
│   ├── banner/
│   │   ├── schemas/banner.schema.ts         # Banner indexes
│   │   └── banner.service.ts                # Optimized banner queries
│   └── tenant/
│       ├── tenant.service.ts                # Tenant read queries
│       └── storefront.controller.ts
```

**Structure Decision**: Mavjud NestJS modulli tuzilishi saqlanadi, har bir modulning o'z schema va service qatlamlariga indekslar va aggregatsiya quvurlari kiritiladi.

## Complexity Tracking

*(Constitution Check talablari to'liq bajarildi, hech qanday arxitekturaviy buzilish yoki murakkablik mavjud emas)*
