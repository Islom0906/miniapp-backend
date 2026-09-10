# Implementation Tasks: Telegram Guruh Bildirishnomalari (Telegram Group Order Notifications)

**Feature Branch**: `001-telegram-group-notifications`

**Status**: Ready for Implementation

**Specification**: [spec.md](./spec.md) | **Implementation Plan**: [plan.md](./plan.md)

---

## Phase 1: Setup (Konfiguratsiya va Ruxsatlar)

**Purpose**: Telegram Webhook va umumiy infratuzilmani yangilash

- [x] T001 `src/modules/telegram/telegram.service.ts` faylidagi `setBotWebhook` metodida `allowed_updates` ro'yxatiga `my_chat_member` va `chat_member` qiymatlarini qo'shish

---

## Phase 2: Foundational (Ma'lumotlar Modeli)

**Purpose**: Barcha User Story'lar uchun zarur bo'lgan baza sxemasini tayyorlash

**⚠️ CRITICAL**: Barcha keyingi bosqichlar ushbu sxema o'zgarishiga tayanadi

- [x] T002 `src/modules/tenant/schemas/tenant.schema.ts` fayliga `telegramGroupId` (Number) va `telegramGroupTitle` (String) maydonlarini qo'shish

**Checkpoint**: Baza modeli tayyor - User Story implementatsiyasini boshlash mumkin

---

## Phase 3: User Story 1 - Botni Guruhga Qo'shish va Avtomatik Bog'lash (Priority: P1) 🎯 MVP

**Goal**: Telegram bot guruhga qo'shilib admin qilinganda avtomatik do'konga bog'lash, adminlik olinsa birikmani tozalash va superguruh migratsiyasini boshqarish

**Independent Test**: Botni Telegram guruhga qo'shib admin huquqi berilganda guruhga tasdiq xabari keladi va bazada `telegramGroupId` saqlanadi; bot chiqarilganda `telegramGroupId` null holatga o'tadi.

### Implementation for User Story 1

- [x] T003 [US1] `src/modules/client/telegram-webhook.controller.ts` faylida `my_chat_member` hodisasini qabul qilish: bot `administrator` qilinganda `chat.id` va `chat.title` ni olib `Tenant` ga saqlash hamda guruhga ulanish tasdiq xabarini yuborish logikasini amalga oshirish
- [x] T004 [US1] `src/modules/client/telegram-webhook.controller.ts` faylida bot `left`, `kicked` yoki `restricted` bo'lganda `Tenant` dan `telegramGroupId` va `telegramGroupTitle` qiymatlarini `null` qilib tozalash logikasini yozish
- [x] T005 [US1] `src/modules/client/telegram-webhook.controller.ts` faylida `message.migrate_to_chat_id` hodisasi kelganda do'kondagi `telegramGroupId` ni yangi superguruh ID siga avtomatik yangilash logikasini qo'shish

**Checkpoint**: User Story 1 to'liq ishga tushadi va guruhni avtomatik aniqlash to'liq ishlaydi

---

## Phase 4: User Story 2 - Yangi Buyurtma Yaratilganda Guruhga Bildirishnoma Yuborish (Priority: P1)

**Goal**: Yangi buyurtma tushganda do'kon egasining shaxsiy lichkasiga xabar yuborishni to'xtatib, barcha buyurtma tafsilotlarini ulangan Telegram guruhiga yuborish

**Independent Test**: Mini app orqali yangi buyurtma berilganda, shaxsiy botga emas, to'g'ridan-to'g'ri ulangan guruhga formatlangan xabar keladi.

### Implementation for User Story 2

- [x] T006 [US2] `src/modules/order/order.service.ts` faylida yangi buyurtma yaratilishida `tenant.ownerChatId` ga yuboriladigan xabarni to'xtatish va agar `tenant.telegramGroupId` mavjud bo'lsa, to'liq buyurtma detallari bilan guruhga `sendOrderNotification` orqali xabar yuborish logikasini o'rnatish

**Checkpoint**: Yangi buyurtmalar do'kon guruhida to'liq ko'rinadi

---

## Phase 5: User Story 3 - Buyurtma Holati O'zgarganda Guruhga Yangilanish Yuborish (Priority: P2)

**Goal**: Buyurtma statusi o'zgarganda (admin tomonidan yangilanganda) guruhga to'liq buyurtma tafsilotlari aks etgan yangi xabar yuborish

**Independent Test**: Admin panelidan buyurtma statusi o'zgartirilganda guruhda to'liq ma'lumotlar bilan yangi bildirishnoma paydo bo'ladi.

### Implementation for User Story 3

- [x] T007 [US3] `src/modules/order/order.service.ts` faylida buyurtma statusi o'zgarganda (`updateStatus` yoki tegishli metodlarda) `tenant.ownerChatId` o'rniga `tenant.telegramGroupId` ga to'liq buyurtma detallari (yangi status, mijoz, mahsulotlar, jami summa) aks etgan yangi xabar yuborishni joriy qilish

---

## Phase 6: User Story 4 - Buyurtmachi Mijozga Shaxsiy Bildirishnoma Borishi (Priority: P2)

**Goal**: Mijoz o'zining shaxsiy botida buyurtma qabul qilingani va status o'zgarishlari haqida xabarlarni uzluksiz olishini ta'minlash

**Independent Test**: Botga ulangan mijoz buyurtma berganda va statusi yangilanganda mijozning lichkasiga buyurtma xabari yetib boradi.

### Implementation for User Story 4

- [x] T008 [US4] `src/modules/order/order.service.ts` da mijozning shaxsiy chatiga (`client.telegramId`) bildirishnoma yuborish mexanizmi to'g'ri va xatosiz ishlashini tekshirish hamda saqlab qolish

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Sifat tekshiruvi, xatoliklar nazorati va build tasdig'i

- [x] T009 [P] Loyihani build qilish (`npm run build`) va linter qoidalarini tekshirish (`npm run lint`)
- [x] T010 [quickstart.md](./quickstart.md) bo'yicha integratsion testlarni tekshirish

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Darhol boshlanadi.
- **Foundational (Phase 2)**: Phase 1 tugagach bajariladi (User Story'larni bloklaydi).
- **User Story 1 (Phase 3)**: Phase 2 dan so'ng bajariladi.
- **User Story 2 (Phase 4)**: Phase 3 dan so'ng yoki parallel bajarilishi mumkin.
- **User Story 3 (Phase 5)**: Phase 2 va Phase 4 dan so'ng bajariladi.
- **User Story 4 (Phase 6)**: Phase 4/5 bilan birgalikda tekshiriladi.
- **Polish (Phase 7)**: Barcha User Story'lar yakunlangach bajariladi.

---

## Implementation Strategy

### MVP First (User Story 1 & 2)
1. Phase 1 (T001) va Phase 2 (T002) ni bajarish.
2. User Story 1 (T003, T004, T005) orqali botni guruhga bog'lashni ishga tushirish.
3. User Story 2 (T006) orqali yangi buyurtmalarni guruhga yo'naltirish.
4. MVP holatini mustaqil tekshirish.
5. User Story 3 (T007) va 4 (T008) ni qo'shish va yakuniy tekshiruv (T009, T010) ni o'tkazish.
