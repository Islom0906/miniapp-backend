# Implementation Plan: Telegram Guruh Bildirishnomalari (Telegram Group Order Notifications)

**Branch**: `001-telegram-group-notifications` | **Date**: 2026-09-10 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/001-telegram-group-notifications/spec.md`

## Summary

Telegram bot guruhga qo'shilib admin qilinganda `my_chat_member` webhook yangilanishi orqali guruhni avtomatik aniqlab do'konga (Tenant) bog'lash, bot chiqarilganda birikmani tozalash, yangi buyurtma yaratilganda va status o'zgarganda xabarlarni do'kon egasining shaxsiy lichkasiga emas, balki ulangan Telegram guruhga to'liq detallari bilan yo'naltirish.

## Technical Context

**Language/Version**: TypeScript 5.8, Node.js (v20+)

**Primary Dependencies**: NestJS 11 (`@nestjs/common`, `@nestjs/mongoose`, `@nestjs/core`), Mongoose 9.x, Telegram Bot API (via Fetch / Webhooks)

**Storage**: MongoDB (Mongoose `Tenant` va `Order` modellari)

**Testing**: Jest unit/integration tests (`npm run test`)

**Target Platform**: Linux / Docker Server (NestJS backend API)

**Project Type**: Web API Backend (Multi-tenant Modular Monolith)

**Performance Goals**: Guruhni 3 soniya ichida avtomatik bog'lash, buyurtma xabarlarini asinxron yuborish (bloklanmagan I/O).

**Constraints**: Buyurtma yaratish va status yangilash API'si Telegram tarmog'i yoki bot xatoliklariga bog'liq bo'lmasligi (100% tranzaksiya barqarorligi).

**Scale/Scope**: Multi-tenant do'konlar (har bir do'kon o'z botiga va guruhiga ega).

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Konstitutsiya Printsipi | Moslik Holati | Izoh |
|---|---|---|
| I. Modulli Arxitektura | **PASS** | Mavjud `modules/tenant`, `modules/telegram`, `modules/order` va `modules/client` doirasida to'g'ri integratsiya qilinadi. |
| II. Multi-Tenancy va API Qatlamlari | **PASS** | Har bir do'kon o'z `tenantId` va alohida bot tokeni orqali izolyatsiyalangan. |
| III. Tip Xavfsizligi va Validatsiya | **PASS** | Mongoose sxemalari va DTO'lar to'liq tiplashtirilgan. |
| IV. O'zbek Tili Standarti | **PASS** | Barcha spetsifikatsiya, reja, shartnomalar va xabar shablonlari o'zbek tilida tayyorlangan. |
| V. Xavfsizlik va Rollar | **PASS** | Webhook va buyurtma endpointlari do'kon tenant huquqlari bilan himoyalangan. |
| VI. Tashqi Integratsiyalar va Media | **PASS** | Telegram API bilan xavfsiz va xatoliklarga chidamli integratsiya amalga oshiriladi. |

## Project Structure

### Documentation (this feature)

```text
specs/001-telegram-group-notifications/
├── spec.md              # Feature specification
├── plan.md              # This implementation plan
├── research.md          # Technical research & decisions (Phase 0)
├── data-model.md        # Data model changes & state transitions (Phase 1)
├── quickstart.md        # Validation & verification guide (Phase 1)
├── contracts/           # Interface contracts (Phase 1)
│   ├── telegram-webhook.contract.md
│   └── group-notifications.contract.md
├── checklists/
│   └── requirements.md
└── tasks.md             # Implementation tasks (/speckit-tasks output)
```

### Source Code (repository root)

```text
src/
├── modules/
│   ├── telegram/
│   │   ├── telegram.service.ts          # setBotWebhook allowed_updates yangilash, xabar yuborish
│   │   └── telegram.module.ts
│   ├── tenant/
│   │   ├── schemas/tenant.schema.ts      # telegramGroupId, telegramGroupTitle maydonlari
│   │   ├── tenant.service.ts             # Webhook sozlamalarini yangilash
│   │   └── tenant.module.ts
│   ├── client/
│   │   ├── telegram-webhook.controller.ts # my_chat_member, migrate_to_chat_id auto-link/unlink logikasi
│   │   └── client.service.ts
│   └── order/
│       ├── order.service.ts              # ownerChatId o'rniga telegramGroupId ga yuborish, to'liq status xabari
│       └── order.module.ts
```

**Structure Decision**: Mavjud NestJS modulli monolit strukturasi saqlanadi. `tenant.schema.ts` da yangi guruh maydonlari ochiladi, `telegram.service.ts` da webhook ruxsatlari to'g'irlanadi, `telegram-webhook.controller.ts` da guruh hodisalari qayta ishlanadi va `order.service.ts` da bildirishnomalar guruhga yo'naltiriladi.

## Complexity Tracking

*Hech qanday konstitutsiya buzilishi yoki asossiz murakkablik aniqlanmadi.*
