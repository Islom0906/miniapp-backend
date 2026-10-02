# Tasks: GET va GET by ID So'rovlarini Optimallashtirish

**Feature**: `002-optimize-get-queries` | **Date**: 2026-10-02  
**Spec**: [`specs/002-optimize-get-queries/spec.md`](file:///home/islom/WebstormProjects/miniapp-backend/specs/002-optimize-get-queries/spec.md)  
**Plan**: [`specs/002-optimize-get-queries/plan.md`](file:///home/islom/WebstormProjects/miniapp-backend/specs/002-optimize-get-queries/plan.md)

---

## Phase 1: Setup (Database Indexes & Infrastructure)

**Purpose**: Barcha asosiy kolleksiyalarda kompozit va bog'lanish indekslarini yaratish

- [X] T001 [P] Configure compound and lookup indexes (`{ tenantId: 1, isDeleted: 1, createdAt: -1 }`, `{ tenantId: 1, isDeleted: 1, categoryId: 1, price: 1 }`, `{ tenantId: 1, isDeleted: 1, title: 1 }`, `{ imageIds: 1 }`) in `src/modules/product/schemas/product.schema.ts`
- [X] T002 [P] Configure compound and lookup indexes (`{ tenantId: 1, isDeleted: 1, createdAt: -1 }`, `{ tenantId: 1, isDeleted: 1, status: 1, createdAt: -1 }`, `{ clientId: 1, isDeleted: 1, createdAt: -1 }`, `{ 'items.productId': 1 }`) in `src/modules/order/schemas/order.schema.ts`
- [X] T003 [P] Configure compound indexes (`{ tenantId: 1, isDeleted: 1, displayOrder: 1 }`, `{ tenantId: 1, isDeleted: 1, parentId: 1 }`, `{ image: 1 }`) in `src/modules/category/schemas/category.schema.ts`
- [X] T004 [P] Configure compound indexes (`{ tenantId: 1, isDeleted: 1, createdAt: -1 }`, `{ favorites: 1 }`) in `src/modules/client/schemas/client.schema.ts`
- [X] T005 [P] Configure compound indexes (`{ tenantId: 1, isActive: 1, displayOrder: 1 }`, `{ imageId: 1 }`) in `src/modules/banner/schemas/banner.schema.ts`
- [X] T006 [P] Configure compound indexes (`{ productId: 1, isDeleted: 1, isApproved: 1, createdAt: -1 }`) in `src/modules/comment/schemas/comment.schema.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Indekslar va bazaviy agregatsiya quvurlari mosligini ta'minlash

- [X] T007 Verify Mongoose schema indexing configuration and ensure tenant isolation `$match` filter consistency across all services

**Checkpoint**: Barcha bazaviy indekslar tayyor — User Story bo'yicha optimallashtirishlarni parallel boshlash mumkin.

---

## Phase 3: User Story 1 - Storefront Ma'lumotlarini Yuqori Tezlikda Yuklash (Priority: P1) 🎯 MVP

**Goal**: Telegram Mini App orqali mijozlar uchun mahsulotlar qidiruvi, katalog, kategoriyalar, bannerlar va mahsulot detallari so'rovlarini 500ms ichida qaytarish.

**Independent Test**: `GET /api/v1/store/products`, `GET /api/v1/store/products/:id`, `GET /api/v1/store/categories`, `GET /api/v1/store/banners` so'rovlarini yuborib, javob vaqti $\le 300\text{ms}$ ekanligini o'lchash.

### Implementation for User Story 1

- [X] T008 [P] [US1] Optimize `ProductService.search()` with unified `$facet` aggregation (fetching data, `$lookup` images, and calculating `totalCount` in single query) in `src/modules/product/product.service.ts`
- [X] T009 [P] [US1] Optimize `ProductService.findOne()` with single aggregation pipeline (`$match` + `$lookup` category and images) in `src/modules/product/product.service.ts`
- [X] T010 [P] [US1] Optimize `CategoryService.findAllByTenant()` with single aggregation pipeline (`$lookup` image and product counts) in `src/modules/category/category.service.ts`
- [X] T011 [P] [US1] Optimize `BannerService.findAll()` and `findOne()` with lean indexed queries and `$lookup` in `src/modules/banner/banner.service.ts`
- [X] T012 [US1] Optimize Storefront `/init` and settings queries in `src/modules/tenant/tenant.service.ts`

**Checkpoint**: Storefront (Mijozlar) o'qish so'rovlari to'liq tezlashdi va mustaqil tekshirildi.

---

## Phase 4: User Story 2 - Do'kon Administratori (Tenant Admin) Boshqaruvida Ro'yxatlar va Tafsilotlarni Tezkor Yuklash (Priority: P1)

**Goal**: Admin panelida yuzlab/minglab buyurtmalar, mahsulotlar, mijozlar va kategoriyalar ro'yxatini va batafsil sahifasini N+1 populatesiz tezkor yuklash.

**Independent Test**: `GET /api/tenant-admin/orders`, `GET /api/tenant-admin/orders/:id`, `GET /api/tenant-admin/clients` chaqirilib, javob vaqti $\le 400\text{ms}$ ekanligini tekshirish.

### Implementation for User Story 2

- [X] T013 [P] [US2] Replace 3-level nested `.populate()` in `OrderService.findAllByTenant()` with single MongoDB Aggregation pipeline (`$lookup` client and product images) in `src/modules/order/order.service.ts`
- [X] T014 [P] [US2] Replace nested `.populate()` in `OrderService.findOne()` with single Aggregation pipeline in `src/modules/order/order.service.ts`
- [X] T015 [P] [US2] Optimize `OrderService.findAllByClient()` with Aggregation pipeline in `src/modules/order/order.service.ts`
- [X] T016 [P] [US2] Optimize `ClientService.findAllByTenant()` and `findOneByTenant()` with lean aggregation in `src/modules/client/client.service.ts`
- [X] T017 [US2] Optimize `ProductService.findAllByTenant()` with lean `$lookup` in `src/modules/product/product.service.ts`

**Checkpoint**: Tenant Admin barcha ro'yxat va tafsilot so'rovlari muvaffaqiyatli optimallashtirildi.

---

## Phase 5: User Story 3 - Super Admin Tizim Boshqaruvi va Monitoring So'rovlarini Tezlashtirish (Priority: P2)

**Goal**: Super Admin uchun barcha do'konlar (tenantlar) ro'yxati, kartalari va umumiy statistikasini kechikishlarsiz yuklash.

**Independent Test**: `GET /api/super-admin/tenants` va `GET /api/super-admin/tenants/cards` so'rovlarini chaqirib, ijro vaqtini o'lchash.

### Implementation for User Story 3

- [X] T018 [P] [US3] Optimize Super Admin tenant list and card metrics with indexed queries in `src/modules/tenant/tenant.service.ts`

**Checkpoint**: Super Admin monitoring so'rovlari optimallashtirildi.

---

## Phase 6: User Story 4 - Dashboard va Analitika So'rovlarini Tezkor Agregatsiya Qilish (Priority: P2)

**Goal**: Dashboard KPI ko'rsatkichlari, tushum, ommabop qidiruvlar va mashhur mahsulotlarni 500ms ichida (maksimal 1s) hisoblab qaytarish.

**Independent Test**: `GET /api/tenant-admin/dashboard/stats`, `GET /api/tenant-admin/dashboard/popular-searches`, `GET /api/tenant-admin/dashboard/popular-products` chaqirilib, tezlikni o'lchash.

### Implementation for User Story 4

- [X] T019 [US4] Parallelize 9 sequential DB queries using `Promise.all` and consolidate order revenue/KPI metrics with `$facet` in `src/modules/dashboard/dashboard.service.ts`
- [X] T020 [P] [US4] Optimize popular searches and top products aggregations in `src/modules/dashboard/dashboard.service.ts`

**Checkpoint**: Dashboard analitika hisoblari 1 soniyadan kam vaqtda bajarilishi ta'minlandi.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Yakuniy sifat nazorati, tip xavfsizligi va ishlash unumdorligi tekshiruvlari

- [X] T021 Code cleanup and TypeScript type alignment across all modified service methods
- [X] T022 [P] Verify project compilation with `npm run build`
- [X] T023 [P] Verify code quality and formatting with `npm run lint`
- [X] T024 Run end-to-end quickstart validation and benchmark response times per `specs/002-optimize-get-queries/quickstart.md`


---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Darhol boshlanishi mumkin (barcha sxemalarga indekslar qo'shiladi)
- **Foundational (Phase 2)**: Phase 1 tugagach bajariladi
- **User Stories (Phase 3+)**: Foundational tugagach, har bir User Story mustaqil yoki ketma-ket (P1 → P2) bajarilishi mumkin:
  - **US1 (Storefront)** va **US2 (Tenant Admin)** eng yuqori ustuvorlikka ega (P1)
  - **US3 (Super Admin)** va **US4 (Dashboard)** P2 ustuvorlikda
- **Polish (Phase 7)**: Barcha User Story'lar tatbiq etilgach bajariladi

### Parallel Opportunities

- Phase 1 dagi barcha vazifalar (T001 - T006) parallel bajarilishi mumkin (alohida schema fayllari).
- Phase 3 dagi T008, T009, T010, T011 parallel bajarilishi mumkin.
- Phase 4 dagi T013, T014, T015, T016 parallel bajarilishi mumkin.

---

## Implementation Strategy

### MVP First (User Story 1 - Storefront)
1. Phase 1 (Schema Indexes) + Phase 2 (Foundations) bajariladi.
2. Phase 3 (Storefront US1) bajariladi.
3. Storefront mahsulotlar va katalog tezligi tekshiriladi (MVP tayyor).
4. Keyin ketma-ket Phase 4 (Admin), Phase 5 (Super Admin) va Phase 6 (Dashboard) ga o'tiladi.
