# Tasks: Ko'p tilli kontent, avtomatik tarjima va bazaviy migratsiya (Multilingual Content, Auto-Translation & Migrations)

**Input**: Design documents from `/specs/004-multilingual-auto-translation/` (`plan.md`, `spec.md`, `data-model.md`, `contracts/`, `research.md`, `quickstart.md`)  
**Prerequisites**: `plan.md`, `spec.md`, `data-model.md`, `contracts/`, `research.md`  

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Parallel bajarilishi mumkin bo'lgan vazifa (mustaqil fayl, boshqa tugallanmagan vazifalarga bog'liqlik yo'q)
- **[Story]**: Tegishli foydalanuvchi hikoyasi (masalan: `[US1]`, `[US2]`, `[US3]`, `[US4]`, `[US5]`)
- Barcha vazifalar tavsifida aniq fayl yo'llari ko'rsatilgan

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Loyihaning umumiy infratuzilmasi, tashqi kutubxonalar va umumiy utilitlarni tayyorlash

- [X] T001 `package.json` fayliga `google-translate-api-x` kutubxonasini o'rnatish (`npm install google-translate-api-x`)
- [X] T002 [P] Storefront API uchun til so'rov parametri validatsiyasi `LanguageQueryDto` ni `src/common/dto/language-query.dto.ts` da yaratish
- [X] T003 [P] MongoDB agregatsiyalari uchun universal ko'p tilli proyeksiyalash funksiyasini `src/common/utils/multilingual-projection.util.ts` da yaratish

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Barcha foydalanuvchi hikoyalari uchun zarur bo'lgan bazaviy Mongoose sxemalari va DTOlarni yangilash

**⚠️ CRITICAL**: Ushbu bosqich to'liq tugallanmaguncha User Story bosqichlari boshlanmaydi.

- [X] T004 [P] `Product` va `ProductOption` sxemalariga ko'p tilli maydonlarni (`title_ru`, `title_en`, `text_ru`, `text_en`, `options.name_ru/en`, `options.values_ru/en`) `src/modules/product/schemas/product.schema.ts` da qo'shish
- [X] T005 [P] `Category` va `CategoryFilter` sxemalariga ko'p tilli maydonlarni (`name_ru`, `name_en`, `filters.key_ru/en`, `filters.values_ru/en`) `src/modules/category/schemas/category.schema.ts` da qo'shish
- [X] T006 [P] `Banner` sxemasiga ko'p tilli maydonlarni (`title_ru`, `title_en`, `description_ru`, `description_en`) `src/modules/banner/schemas/banner.schema.ts` da qo'shish
- [X] T007 [P] Mahsulot DTOlarini (`create-product.dto.ts`, `update-product.dto.ts`) yangi ko'p tilli maydonlar bilan `src/modules/product/dto/` papkasida kengaytirish
- [X] T008 [P] Kategoriya DTOlarini (`create-category.dto.ts`, `update-category.dto.ts`) yangi ko'p tilli maydonlar bilan `src/modules/category/dto/` papkasida kengaytirish
- [X] T009 [P] Banner DTOlarini (`create-banner.dto.ts`, `update-banner.dto.ts`) yangi ko'p tilli maydonlar bilan `src/modules/banner/dto/` papkasida kengaytirish

**Checkpoint**: Barcha sxemalar va DTOlar tayyor — endi User Story bosqichlariga o'tish mumkin.

---

## Phase 3: User Story 1 - Admin panelda avtomatik tarjima va ko'p tilli boshqaruv (Priority: P1) 🎯 MVP

**Goal**: Do'kon administratori uchun bitta tugma orqali o'zbekcha kiritilgan matnlarni rus va ingliz tillariga paketli (batch) avtomatik tarjima qilib beruvchi markazlashgan servis va endpoint yaratish.

**Independent Test**: `POST /api/tenant-admin/translate` endpointiga matnlar va massivlar yuborilganda, $\le 3\text{s}$ ichida `ru` va `en` bloklarida to'liq tarjima qaytishi va admin panel formalariga joylashishi mumkinligi tekshiriladi.

- [X] T010 [P] [US1] Paket tarjima so'rovi va javobi uchun `TranslateRequestDto` hamda `TranslateResponseDto` ni `src/modules/translate/dto/translate.dto.ts` da yaratish
- [X] T011 [US1] `google-translate-api-x` orqali matnlar va massivlarni parallel (`Promise.all`) tarjima qiluvchi `TranslateService` ni `src/modules/translate/translate.service.ts` da yaratish
- [X] T012 [US1] `POST /api/tenant-admin/translate` endpointini yaratish va unga `JwtAuthGuard`, `RolesGuard` (`tenant_admin`, `super_admin`) himoyasini `src/modules/translate/translate.controller.ts` da ulash
- [X] T013 [US1] `TranslateModule` ni `src/modules/translate/translate.module.ts` da shakllantirish va `src/app.module.ts` ga import qilish

**Checkpoint**: User Story 1 to'liq ishlaydi — admin panel barcha modullar uchun matnlarni avtomatik tarjima qila oladi.

---

## Phase 4: User Story 2 - Telegram Mini App mijozlariga tanlangan tilda kontent taqdim etish va ko'p tilli qidiruv (Priority: P1)

**Goal**: Telegram Mini App storefront endpointlarida `lang` parametri orqali tanlangan tildagi kontentni $\le 0.5\text{s}$ da universal maydon nomlari ostida qaytarish va barcha tillar bo'yicha qidiruvni ta'minlash.

**Independent Test**: `GET /api/v1/store/products?lang=ru` va `GET /api/v1/store/categories?lang=en` chaqirilganda, javobdagi `title`, `options`, `name`, `filters` mos tilda qaytishi, qo'shimcha `_ru` prefikslari chiqmasligi va universal qidiruv to'g'ri ishlashi tekshiriladi.

- [X] T014 [P] [US2] `ProductService.search` va `ProductService.findOne` metodlariga ko'p tilli agregatsiya proyeksiyasini va barcha til maydonlari (`title`, `title_ru`, `title_en`, `text`, `text_ru`, `text_en`) bo'yicha universal qidiruv logikasini `src/modules/product/product.service.ts` da integratsiya qilish
- [X] T015 [P] [US2] `ProductPublicController` endpointlariga (`GET /api/v1/store/products` va `GET /api/v1/store/products/:id`) `lang` parametrini qabul qilib servisga uzatishni `src/modules/product/product-public.controller.ts` da joriy qilish
- [X] T016 [P] [US2] `CategoryService.findAllByTenant` va `CategoryService.findOne` metodlariga ko'p tilli agregatsiya proyeksiyasini `src/modules/category/category.service.ts` da integratsiya qilish
- [X] T017 [P] [US2] `CategoryPublicController` endpointlariga (`GET /api/v1/store/categories` va `GET /api/v1/store/categories/:id`) `lang` parametrini qabul qilib servisga uzatishni `src/modules/category/category-public.controller.ts` da joriy qilish
- [X] T018 [P] [US2] `BannerService.findActive` metodiga ko'p tilli agregatsiya proyeksiyasini `src/modules/banner/banner.service.ts` da integratsiya qilish
- [X] T019 [P] [US2] `BannerPublicController` endpointiga (`GET /api/v1/store/banners`) `lang` parametrini qabul qilib servisga uzatishni `src/modules/banner/banner-public.controller.ts` da joriy qilish

**Checkpoint**: User Story 1 va 2 to'liq ishlaydi — Mini App mijozlari tanlangan tilda xarid qila oladi.

---

## Phase 5: User Story 3 - Bazadagi mavjud ma'lumotlarni xavfsiz migratsiya qilish (Priority: P2)

**Goal**: Bazadagi mavjud mahsulotlar, kategoriyalar va bannerlarga yangi ko'p tilli maydonlarni `null` qiymat bilan tezkor va xavfsiz qo'shuvchi `migrate-mongo` migratsiyasini yaratish.

**Independent Test**: `npx migrate-mongo up` buyrug'i bajarilganda mavjud o'zbekcha matnlar o'zgarmasdan saqlanishi, yangi maydonlar `null` bo'lib qo'shilishi va `down` orqali toza qaytarilishi tasdiqlanadi.

- [X] T020 [US3] `products`, `categories` va `banners` to'plamlariga yangi ko'p tilli maydonlarni xavfsiz initsializatsiya qiluvchi migratsiya faylini `migrations/20261031150000-add-multilingual-fields.js` da yaratish
- [X] T021 [US3] Migratsiyani `npx migrate-mongo up` va `npx migrate-mongo down` orqali sinab, idempotency va ma'lumotlar butunligini tekshirish

**Checkpoint**: Bazadagi barcha eski yozuvlar yangi tizimga xavfsiz o'tkazildi.

---

## Phase 6: User Story 4 - Tarjima mavjud bo'lmaganda zaxira tilga qaytish (Fallback) (Priority: P2)

**Goal**: Biror mahsulot, toifa yoki bannerda rus yoki ingliz tili to'ldirilmagan bo'lsa (`null` yoki bo'sh bo'lsa), xaridorga bo'shliq o'rniga sukut bo'yicha asosiy o'zbekcha matn qaytarilishini ta'minlash.

**Independent Test**: Ruscha tarjimasi yo'q mahsulot `lang=ru` bilan so'ralganda `title` va `text` qiymatlarida o'zbekcha matn chiqishi tekshiriladi.

- [X] T022 [US4] `src/common/utils/multilingual-projection.util.ts` da `$ifNull` va `$cond` orqali bo'sh satr yoki null kelganda asosiy `uz` matniga qaytuvchi xavfsiz fallback logikasini mustahkamlash
- [X] T023 [US4] `ProductService.findOne` va `CategoryService.findOne` to'g'ridan-to'g'ri hujjat o'qish holatlarida zaxira tilga qaytishni `src/modules/product/product.service.ts` hamda `src/modules/category/category.service.ts` da tekshirish va ta'minlash

**Checkpoint**: Tarjima bo'lmagan holatlarda 100% zaxira tilga qaytish kafolatlandi.

---

## Phase 7: User Story 5 - Admin panelda qo'lda ko'p tilli tahrirlash (Priority: P3)

**Goal**: Administrator avtomatik tarjimani ishlatmasdan ham qo'lda rus va ingliz tilidagi maydonlarni kiritishi va yangilashi mumkinligini ta'minlash.

**Independent Test**: `POST` yoki `PUT` so'rovlarida `title_ru`, `name_en` maydonlari qo'lda uzatilganda, ular bazaga to'g'ri yozilishi tekshiriladi.

- [X] T024 [US5] `ProductService.create` va `ProductService.update` metodlarida qo'lda kiritilgan `title_ru/en`, `text_ru/en`, `options` tarjimalarini saqlashni `src/modules/product/product.service.ts` da tekshirish va tasdiqlash
- [X] T025 [US5] `CategoryService.create` va `CategoryService.update` metodlarida qo'lda kiritilgan `name_ru/en`, `filters` tarjimalarini saqlashni `src/modules/category/category.service.ts` da tekshirish va tasdiqlash
- [X] T026 [US5] `BannerService.create` va `BannerService.update` metodlarida qo'lda kiritilgan `title_ru/en`, `description_ru/en` tarjimalarini saqlashni `src/modules/banner/banner.service.ts` da tekshirish va tasdiqlash

**Checkpoint**: Administrator barcha tillar bo'yicha to'liq qo'lda tahrirlash imkoniyatiga ega.

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Kod sifatini tekshirish, linter, testlar va hujjatlashtirish

- [X] T027 [P] TypeScript kompilyatsiyasi (`npm run build`) va linter qoidalarini (`npm run lint`) tekshirish va xatoliklarni bartaraf etish
- [X] T028 `specs/004-multilingual-auto-translation/quickstart.md` dagi barcha sinov stsenariylarini to'liq tekshirib chiqish
- [X] T029 [P] Controllerlar Swagger hujjatlarida `@ApiQuery({ name: 'lang', enum: ['uz', 'ru', 'en'] })` izohlarini yangilash

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Bog'liqlik yo'q — darhol boshlanadi.
- **Foundational (Phase 2)**: Phase 1 ga bog'liq — Barcha User Story'lar uchun to'siq (BLOCKING).
- **User Story 1 (Phase 3)**: Phase 2 dan so'ng boshlanadi (Admin Translate API).
- **User Story 2 (Phase 4)**: Phase 2 dan so'ng boshlanadi (Storefront Multilingual API).
- **User Story 3 (Phase 5)**: Phase 2 dan so'ng boshlanadi (Bazaviy migratsiya).
- **User Story 4 (Phase 6)**: Phase 4 ga integratsiya qilinadi.
- **User Story 5 (Phase 7)**: Phase 2 dan so'ng CRUD tekshiruvlari.
- **Polish (Phase 8)**: Barcha hikoyalar tugagach bajariladi.

---

## Parallel Execution Examples

### Foundational Phase (Phase 2):
```bash
# Ushbu modellar parallel yangilanishi mumkin:
Task: T004 "Product schema update in src/modules/product/schemas/product.schema.ts"
Task: T005 "Category schema update in src/modules/category/schemas/category.schema.ts"
Task: T006 "Banner schema update in src/modules/banner/schemas/banner.schema.ts"
```

### Storefront Phase (Phase 4):
```bash
# Ushbu xizmatlar parallel integratsiya qilinishi mumkin:
Task: T014 "ProductService aggregation update in src/modules/product/product.service.ts"
Task: T016 "CategoryService aggregation update in src/modules/category/category.service.ts"
Task: T018 "BannerService aggregation update in src/modules/banner/banner.service.ts"
```

---

## Implementation Strategy (Amalga Oshirish Strategiyasi)

### 1. MVP Qamrovi (Minimum Viable Product)
- Phase 1 (Setup) + Phase 2 (Foundational) + Phase 3 (User Story 1: Admin Translate API).
- **Natija**: Admin panel darhol matnlarni avtomatik tarjima qilishni boshlay oladi.

### 2. Bosqichma-bosqich Yetkazib Berish (Incremental Delivery)
- **Increment 1**: MVP (Avtomatik tarjima servisi va endpointi).
- **Increment 2**: User Story 2 (Storefront Mini App uchun ko'p tilli GET so'rovlari va universal qidiruv).
- **Increment 3**: User Story 3 (Mavjud ma'lumotlar bazasini `migrate-mongo` orqali yangilash).
- **Increment 4**: User Story 4 & 5 (Fallback zaxira til logikasi va qo'lda CRUD tahrirlash).
- **Increment 5**: Polish (Build, Lint, Swagger, Quickstart tekshiruvi).
