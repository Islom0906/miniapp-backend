# Ishlar Ro'yxati (Tasks): POS Oflayn Savdo va Birlashgan Tizim

**Feature**: `003-pos-offline-sales`  
**Kiritilgan Hujjatlar**: `spec.md`, `plan.md`, `research.md`, `data-model.md`, `contracts/`, `quickstart.md`  

---

## Phase 1: Setup (Shared Infrastructure)

**Maqsad**: POS moduli, kassa apparatlari va umumiy tuzilmani backend hamda frontend uchun tayyorlash

- [X] T001 Yagona POS moduli kataloglarini yaratish (dto, schemas, controllers, services) `src/modules/pos/`
- [X] T002 [P] `miniapp-admin` da POS komponentlari katalogini yaratish `../miniapp-admin/src/components/pos/`
- [X] T003 [P] `miniapp-admin` da POS va tenant API modullari fayllarini yaratish `../miniapp-admin/src/api/pos.ts` va `../miniapp-admin/src/api/tenant.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Maqsad**: Barcha foydalanuvchi stsenariylari uchun zarur bo'lgan asosiy ma'lumotlar sxemalari, kassir rollari va indekslarni yaratish

**⚠️ DIQQAT**: Ushbu bosqich to'liq tugallanmaguncha birorta ham User Story amalga oshirilishi mumkin emas.

- [X] T004 `TenantSchema` ga `salesChannelMode`, `posSettings` qo'shish va `botToken` ni ixtiyoriy qilish `src/modules/tenant/schemas/tenant.schema.ts`
- [X] T005 [P] `User` modeliga `CASHIER` rolini va `cashierPermissions` maydonini qo'shish `src/user/user.interface.ts` hamda `src/user/user.model.ts`
- [X] T006 [P] `TenantScopeGuard` ni `CASHIER` roli uchun tenant izolyatsiyasini qo'llab-quvvatlaydigan qilib yangilash `src/auth/guards/tenant-scope.guard.ts`
- [X] T007 [P] `PosRegister` Mongoose sxemasini va `{ tenantId, code }` unikal indeksini yaratish `src/modules/pos/schemas/pos-register.schema.ts`
- [X] T008 [P] `PosShift` Mongoose sxemasini (`registerId`, `cashierId`, `totalDiscounts`, `discrepancy`) yaratish `src/modules/pos/schemas/pos-shift.schema.ts`
- [X] T009 [P] `PosRefund` Mongoose sxemasini va indekslarini yaratish `src/modules/pos/schemas/pos-refund.schema.ts`
- [X] T010 [P] `Product` va `ProductVariant` sxemalariga `barcode`, `sku`, `stockCount` maydonlari va kompozit indekslarni qo'shish `src/modules/product/schemas/product.schema.ts`
- [X] T011 [P] `Order` va `OrderItem` sxemalariga `channel: 'pos'`, `registerId`, `posShiftId`, `cashierId`, chegirmalar va `paymentBreakdown` maydonlarini kiritish `src/modules/order/schemas/order.schema.ts`
- [X] T012 POS modulini yaratish va `app.module.ts` ga ulash `src/modules/pos/pos.module.ts` hamda `src/app.module.ts`

**Nazorat nuqtasi (Checkpoint)**: Sxemalar va baza poydevori tayyor - stsenariylar implementatsiyasini mustaqil boshlash mumkin.

---

## Phase 3: User Story 1 - Savdo Kanallarini Boshqarish va Yoqish (Priority: P1) 🎯 MVP

**Maqsad**: Super Admin har bir do'konga savdo kanali rejimini (`pos_only`, `online_only`, `hybrid`) o'rnatishi va do'kon darajasida kanallarni boshqarish

**Mustaqil Tekshirish (Independent Test)**: Super Admin `TenantDetail` orqali savdo kanalini o'zgartirganda backendda `salesChannelMode` yangilanishi va tenant admin profilida to'g'ri aks etishi.

### Implementation for User Story 1

- [X] T013 [US1] Savdo kanalini yangilash DTO sini yaratish `src/modules/tenant/dto/update-sales-channel.dto.ts`
- [X] T014 [US1] SuperAdmin uchun do'kon savdo kanalini o'zgartirish metodini `tenant.service.ts` ga kiritish `src/modules/tenant/tenant.service.ts`
- [X] T015 [US1] SuperAdmin controllerida `PUT /api/super-admin/tenants/:id/sales-channel` endpointini yaratish `src/modules/tenant/super-admin.controller.ts`
- [X] T016 [P] [US1] Tenant profili endpointida (`GET /api/tenant-admin/tenant/profile`) `salesChannelMode` va `posSettings` qaytarilishini ta'minlash `src/modules/tenant/tenant.controller.ts`

**Nazorat nuqtasi**: Super Admin do'kon savdo kanallarini backend orqali boshqara oladi.

---

## Phase 4: User Story 2 - POS Kassa Ish Smencilari va Tezkor Savdo Jarayoni (Priority: P1)

**Maqsad**: Kassa apparatlari kesimida parallel smenalarni ochish/yopish, shtrix-kod skanerlash (< 1s), qo'lda chegirmalar, aralash to'lovlar va chek shakllantirish bo'yicha backend servislari

**Mustaqil Tekshirish (Independent Test)**: Muayyan kassa apparatida smena ochilib, shtrix-kod bilan tovar (yoki variant) topilib, chegirma va aralash to'lov bilan kassa savdosi amalga oshirilganda ombor zaxirasi kamayishi va smena tushumi to'g'ri hisoblanishi.

### Implementation for User Story 2

- [X] T017 [P] [US2] Kassa apparati DTO sini yaratish `src/modules/pos/dto/create-register.dto.ts`
- [X] T018 [P] [US2] Kassa smenalari DTO larini yaratish (`open-shift.dto.ts`, `close-shift.dto.ts`) `src/modules/pos/dto/open-shift.dto.ts` va `src/modules/pos/dto/close-shift.dto.ts`
- [X] T019 [P] [US2] Kassa savdosi DTO sini (chegirmalar, aralash to'lov, mahsulot va variantlar bilan) yaratish `src/modules/pos/dto/create-pos-sale.dto.ts`
- [X] T020 [US2] Kassa apparatlari (`PosRegister`) CRUD servis metodlarini `pos.service.ts` da joriy qilish `src/modules/pos/pos.service.ts`
- [X] T021 [US2] Mahsulot va uning variantlarini shtrix-kod (`barcode`) hamda artikul (`sku`) bo'yicha 1 soniyadan kam vaqtda topuvchi tezkor qidiruv metodini `product.service.ts` da yaratish `src/modules/product/product.service.ts`
- [X] T022 [US2] Kassa apparati bo'yicha smena ochish, joriy X-hisobot va Z-hisobot (tafovutni hisoblash) bilan yopish logikasini `pos.service.ts` da amalga oshirish `src/modules/pos/pos.service.ts`
- [X] T023 [US2] POS savdo chekini shakllantirish, atomik ombor qoldig'ini kamaytirish, tovar va savat chegirmalarini hisoblash hamda smena tushumini yangilash logikasini `pos.service.ts` da yaratish `src/modules/pos/pos.service.ts`
- [X] T024 [US2] Kassa apparatlari, smenalar, mahsulot skaneri va savdo endpointlarini `pos.controller.ts` ga kiritish `src/modules/pos/pos.controller.ts`

**Nazorat nuqtasi**: Backend kassa apparatlari, parallel smenalar, tezkor qidiruv va savdo operatsiyalarini to'liq qabul qiladi.

---

## Phase 5: User Story 5 - miniapp-admin: Savdo Kanallari va POS Sozlamalari Boshqaruvi (Priority: P1)

**Maqsad**: `miniapp-admin` interfeysida Super Admin uchun savdo kanalini sozlash, Tenant Admin uchun dinamik menyular, kassa apparatlari va kassirlar boshqaruvini joriy qilish

**Mustaqil Tekshirish (Independent Test)**: Super Admin `TenantDetail` sahifasida savdo kanalini o'zgartirganda `Sidebar.jsx` menyusi dinamik yangilanishi va Sozlamalar sahifasida kassa apparatlari va kassir xodimlari saqlanishi.

### Implementation for User Story 5

- [X] T025 [P] [US5] `miniapp-admin` da savdo kanallarini yangilash va profil olish API funksiyalarini kiritish `../miniapp-admin/src/api/tenant.ts`
- [X] T026 [US5] `miniapp-admin` ning `TenantDetail.tsx` sahifasiga Savdo Kanali (`pos_only`, `online_only`, `hybrid`) sozlash kartasini qo'shish `../miniapp-admin/src/pages/TenantDetail.tsx`
- [X] T027 [US5] `miniapp-admin` ning `TenantsList.jsx` ro'yxatiga savdo kanali indikatorini qo'shish `../miniapp-admin/src/pages/TenantsList.jsx`
- [X] T028 [US5] `miniapp-admin` ning `Sidebar.jsx` komponentiga `tenant.salesChannelMode` bo'yicha dinamik filtrlashni qo'shish `../miniapp-admin/src/components/Sidebar.jsx`
- [X] T029 [US5] `miniapp-admin` ning `Settings.jsx` sahifasiga "POS Kassa Sozlamalari" tabini qo'shish (chek sarlavha/pastki yozuvi, 58/80mm o'lchami, to'lov usullari, kassa apparatlari va kassirlar ro'yxati) `../miniapp-admin/src/pages/Settings.jsx`

**Nazorat nuqtasi**: Savdo kanallari va do'kon sozlamalari `miniapp-admin` da to'liq boshqariladi.

---

## Phase 6: User Story 6 - miniapp-admin: POS Kassa Terminali (`/app/pos`) va Smencilarni Yuritish (Priority: P1)

**Maqsad**: Kassir uchun tezkor kassa savdo terminali, kassa apparatini tanlash, savat, shtrix-kod skaner, qo'lda chegirmalar, aralash to'lov va 58mm/80mm termal chek chop etish interfeysi

**Mustaqil Tekshirish (Independent Test)**: Kassir login/parol bilan kirib, kassa apparatini tanlab smena ochishi, skaner bilan tovar qo'shishi, chegirma berishi, aralash to'lovni tasdiqlab termal chek chiqarishi va smenani Z-hisobot bilan yopishi.

### Implementation for User Story 6

- [X] T030 [P] [US6] `miniapp-admin` da POS API mijoz funksiyalarini (registers, shifts, scan, sales, settings) yaratish `../miniapp-admin/src/api/pos.ts`
- [X] T031 [P] [US6] Kassir roli (`CASHIER`) uchun `ProtectedRoute.jsx` ni yangilash va faqat kassa sahifalariga ruxsat berish `../miniapp-admin/src/components/ProtectedRoute.jsx`
- [X] T032 [P] [US6] Shtrix-kod kiritish va skanerni avtomatik tutuvchi komponent yaratish `../miniapp-admin/src/components/pos/BarcodeScannerInput.tsx`
- [X] T033 [P] [US6] Kassa savatchasi komponentini yaratish (soni, variantlari, tovar chegirmasi, savat chegirmasi) `../miniapp-admin/src/components/pos/PosCart.tsx`
- [X] T034 [P] [US6] To'lov modali komponentini yaratish (Naqd, Karta, QR, Aralash to'lov va Qaytim hisoblagich, Nasiyasiz) `../miniapp-admin/src/components/pos/PaymentModal.tsx`
- [X] T035 [P] [US6] Kassa apparatini tanlash, smena ochish va yopish modali komponentini yaratish (Z-hisobot va tafovut) `../miniapp-admin/src/components/pos/ShiftModal.tsx`
- [X] T036 [P] [US6] 58mm va 80mm formatdagi CSS termal chek chop etish shablonini yaratish `../miniapp-admin/src/components/pos/ReceiptPrintTemplate.tsx`
- [X] T037 [US6] Asosiy Kassa savdo terminali sahifasini yaratish `../miniapp-admin/src/pages/PosTerminal.tsx`
- [X] T038 [US6] Kassa smenalari arxivi va X/Z hisobotlar tarixini ko'rsatuvchi sahifani yaratish `../miniapp-admin/src/pages/PosShifts.tsx`
- [X] T039 [US6] `miniapp-admin` ning `App.jsx` iga `/app/pos` va `/app/pos/shifts` marshrutlarini ulash `../miniapp-admin/src/App.jsx`

**Nazorat nuqtasi**: Kassir terminali va smenalarni boshqarish frontendda to'liq ishga tushadi.

---

## Phase 7: User Story 3 - Umumiy Baza va Real-Vaqt Ombor Qoldig'i Sinxronizatsiyasi (Priority: P2)

**Maqsad**: POS kassada yoki Telegram Mini Appda savdo bo'lganda yagona bazadagi ombor qoldig'ini zudlik bilan atomik kamaytirish va manfiy zaxira (overselling) hosil bo'lishining oldini olish

**Mustaqil Tekshirish (Independent Test)**: Mahsulot yoki uning variantidan 1 dona qolganda, bir vaqtning o'zida ham kassada sotish, ham Mini Appda buyurtma berishga urinilganda faqat bittasi muvaffaqiyatli o'tishi va ikkinchisiga zaxira yetarli emasligi bildirilishi.

### Implementation for User Story 3

- [X] T040 [US3] Oddiy mahsulotlar va variantlar uchun MongoDB atomik zaxira kamaytirish tekshiruvini qat'iylashtirish `src/modules/product/product.service.ts`
- [X] T041 [US3] Telegram Mini App onlayn buyurtmalarida mahsulot variantlari qoldig'ini POS bilan bir xil atomik zaxiradan chegirishni ta'minlash `src/modules/order/order.service.ts`
- [X] T042 [US3] Ombor qoldig'i 0 ga tushganda POS terminali va Mini App vitrinasida xaridni bloklash mantiqini sozlash `src/modules/product/product.service.ts`

**Nazorat nuqtasi**: Yagona ombor qoldig'i real-vaqtda oflayn va onlayn kanallar o'rtasida ziddiyatsiz sinxronlashadi.

---

## Phase 8: User Story 4 - Oflayn Do'kon Sozlamalari va Kassa Boshqaruvi (Priority: P2)

**Maqsad**: Do'kon administratori chek rekvizitlarini (header, footer, qog'oz kengligi), to'lov turlarini, kassa apparatlarini va kassirlar ro'yxatini to'liq boshqara olishi

**Mustaqil Tekshirish (Independent Test)**: Administrator chek parametrlarini o'zgartirganda va yangi kassir yaratganda ma'lumotlar saqlanishi hamda yangi kassir o'z akkaunti bilan tizimga muvaffaqiyatli kira olishi.

### Implementation for User Story 4

- [X] T043 [P] [US4] POS sozlamalarini yangilash DTO sini yaratish `src/modules/pos/dto/update-pos-settings.dto.ts`
- [X] T044 [P] [US4] Kassir yaratish va tahrirlash DTO larini yaratish `src/modules/pos/dto/create-cashier.dto.ts`
- [X] T045 [US4] POS sozlamalari va kassir foydalanuvchilarini boshqarish CRUD servis logikasini `pos.service.ts` da joriy qilish `src/modules/pos/pos.service.ts`
- [X] T046 [US4] POS sozlamalari va kassirlar API endpointlarini `pos.controller.ts` ga kiritish `src/modules/pos/pos.controller.ts`

**Nazorat nuqtasi**: Do'kon administratori oflayn POS parametrlarini to'liq mustaqil sozlashi mumkin.

---

## Phase 9: User Story 7 - miniapp-admin: Buyurtmalar Arxivi, Shtrix-kodlar va Qaytarishlar (Priority: P2)

**Maqsad**: Buyurtmalar ro'yxatida onlayn/oflayn filtrlash, kassa cheki bo'yicha tovarlarni qaytarish (refund) va Mahsulotlar sahifasida shtrix-kod va variantlar zaxirasini boshqarish

**Mustaqil Tekshirish (Independent Test)**: Buyurtmalar sahifasida "Oflayn POS" filtri ishlashi, chekdan tovarni qaytarish (refund) qilinganda ombor zaxirasi qayta tiklanishi va Mahsulot kartasida kiritilgan shtrix-kod kassa terminalida darhol topilishi.

### Implementation for User Story 7

- [X] T047 [P] [US7] Mahsulotni qaytarish (refund) DTO sini yaratish `src/modules/pos/dto/create-refund.dto.ts`
- [X] T048 [US7] Qaytarish servis logikasini (variant/mahsulot ombor qoldig'ini qayta tiklash, smena qaytarish tushumini yangilash) `pos.service.ts` da amalga oshirish `src/modules/pos/pos.service.ts`
- [X] T049 [US7] Qaytarish endpointini kiritish `POST /api/tenant-admin/pos/refunds` `src/modules/pos/pos.controller.ts`
- [X] T050 [US7] `miniapp-admin` ning `Orders.jsx` sahifasiga savdo kanallari filtri (`Barchasi`, `Onlayn Mini App`, `Oflayn POS`) va Qaytarish (Refund) tugmasini qo'shish `../miniapp-admin/src/pages/Orders.jsx`
- [X] T051 [US7] `miniapp-admin` ning `ProductForm.tsx` va `Products.tsx` ga asosiy mahsulot hamda uning har bir varianti uchun shtrix-kod (barcode) va ombor qoldig'ini kiritish imkoniyatini ulash `../miniapp-admin/src/components/ProductForm.tsx` hamda `../miniapp-admin/src/pages/Products.tsx`

**Nazorat nuqtasi**: Kassa arxivi, tovarlarni qaytarish va shtrix-kodlar boshqaruvi to'liq ishlaydi.

---

## Phase 10: Polish & Cross-Cutting Concerns

**Maqsad**: Kod sifatini tekshirish, kompilyatsiya xatolarini bartaraf etish va yakuniy end-to-end tekshiruvlar

- [X] T052 Backend loyihasini kompilyatsiya qilish va xatoliklarni tekshirish `src/` (`npm run build`, `npm run lint`)
- [X] T053 Frontend `miniapp-admin` loyihasini kompilyatsiya qilish va tekshirish `../miniapp-admin/src/` (`cd ../miniapp-admin && npm run build`)
- [X] T054 [P] Swagger OpenAPI hujjatlarini yangi POS endpointlari bilan yangilash va tekshirish `src/modules/pos/pos.controller.ts`
- [X] T055 `quickstart.md` bo'yicha barcha 8 ta integratsion stsenariyni to'liq tekshirib chiqish `specs/003-pos-offline-sales/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Darhol boshlanadi, hech qanday qaramligi yo'q.
- **Foundational (Phase 2)**: Phase 1 tugagach boshlanadi. BARCHA User Story larni BLOKLAYDI.
- **User Story 1 (Phase 3 - P1)**: Phase 2 tugagach boshlanadi. Tizimning MVP poydevori.
- **User Story 2 (Phase 4 - P1)**: Phase 2 va Phase 3 tugagach boshlanadi.
- **User Story 5 (Phase 5 - P1)**: Phase 3 tugagach boshlanishi mumkin.
- **User Story 6 (Phase 6 - P1)**: Phase 4 va Phase 5 tugagach boshlanadi (POS terminali va to'lov).
- **User Story 3 (Phase 7 - P2)**: Phase 4 va Phase 6 tugagach boshlanadi (Zaxira ziddiyatsizligi).
- **User Story 4 (Phase 8 - P2)**: Phase 4 va Phase 5 tugagach boshlanadi (POS sozlamalari).
- **User Story 7 (Phase 9 - P2)**: Phase 6 va Phase 7 dan keyin boshlanadi (Refund va buyurtmalar).
- **Polish (Phase 10)**: Barcha User Story lar amalga oshirilgach yakuniy tekshiruv uchun bajariladi.

### Parallel Imkoniyatlar (Parallel Execution Opportunities)

- Phase 1 dagi barcha `[P]` vazifalari parallel bajarilishi mumkin (T002, T003).
- Phase 2 dagi barcha model va sxema vazifalari `[P]` mustaqil fayllarda parallel bajarilishi mumkin (T005, T006, T007, T008, T009, T010, T011).
- Phase 4 da DTO yaratish vazifalari `[P]` parallel ishga tushirilishi mumkin (T017, T018, T019).
- Phase 6 da kassa terminali komponentlari `[P]` mustaqil fayllarda parallel yaratilishi mumkin (T030, T031, T032, T033, T034, T035, T036).
- Phase 8 va Phase 9 dagi DTO lar `[P]` parallel bajarilishi mumkin.

---

## Parallel Example: User Story 6 (miniapp-admin POS Terminal)

```bash
# Quyidagi mustaqil komponentlarni bir vaqtda parallel yaratish mumkin:
Task: "miniapp-admin da POS API mijoz funksiyalarini yaratish in ../miniapp-admin/src/api/pos.ts"
Task: "Kassir roli (CASHIER) uchun ProtectedRoute.jsx ni yangilash in ../miniapp-admin/src/components/ProtectedRoute.jsx"
Task: "Shtrix-kod kiritish va skanerni avtomatik tutuvchi komponent yaratish in ../miniapp-admin/src/components/pos/BarcodeScannerInput.tsx"
Task: "Kassa savatchasi komponentini yaratish in ../miniapp-admin/src/components/pos/PosCart.tsx"
Task: "To'lov modali komponentini yaratish in ../miniapp-admin/src/components/pos/PaymentModal.tsx"
Task: "ShiftModal komponentini yaratish in ../miniapp-admin/src/components/pos/ShiftModal.tsx"
Task: "ReceiptPrintTemplate komponentini yaratish in ../miniapp-admin/src/components/pos/ReceiptPrintTemplate.tsx"
```

---

## Implementation Strategy (MVP First)

### 1. MVP Qamrovi (Minimum Viable Product)
- **Phase 1**: Setup
- **Phase 2**: Foundational (Sxemalar, indekslar, rollar)
- **Phase 3**: User Story 1 (Savdo kanallarini boshqarish)
- **Phase 4**: User Story 2 (Backend kassa apparatlari, smenalar, shtrix-kod skan, aralash to'lov, chek)
- **Tekshirish**: Kassa smenasini ochish, tovar skan qilish, chek shakllantirish va ombor zaxirasi kamayishini mustaqil sinash.

### 2. Bosqichma-bosqich yetkazib berish (Incremental Delivery)
- **2-qadam**: Phase 5 va Phase 6 (`miniapp-admin` da POS Terminal interfeysi, savatcha, chegirmalar, termal printerda chek chiqarish).
- **3-qadam**: Phase 7 (Real-vaqtda onlayn/oflayn zaxira ziddiyatsizligini qat'iylashtirish).
- **4-qadam**: Phase 8 va Phase 9 (Sozlamalar, kassir boshqaruvi, chek bo'yicha tovar qaytarish (refund) va Mahsulotlar kartasida shtrix-kodlar boshqaruvi).
- **5-qadam**: Phase 10 (Loyihalarni to'liq yig'ish va quickstart stsenariylari orqali tekshirish).
