# Amalga Oshirish Rejasi (Implementation Plan): Oflayn Do'kon Savdosi (POS) va Birlashgan Savdo Tizimi

**Branch**: `003-pos-offline-sales` | **Sana**: 2026-10-14 | **Spetsifikatsiya**: [spec.md](./spec.md)

**Kirish**: `specs/003-pos-offline-sales/spec.md` va 2026-10-14 clarification sessiyasi natijalari.

---

## 1. Xulosa (Summary)

Ushbu funksionallik mavjud ko'p do'konli (multi-tenant) tizimga to'laqonli oflayn do'kon savdosi (POS - Point of Sale) modulini joriy qiladi. Barcha savdo kanallari (onlayn Telegram Mini App va oflayn jismoniy do'kon kassalari) yagona mahsulotlar va ombor qoldig'i bazasiga tayanadi.
Super Admin har bir tenant uchun savdo kanalini (`Faqat POS`, `Faqat Mini App`, `Gibrid`) belgilaydi.
Do'konda bir vaqtning o'zida bir nechta kassa apparatlari (`PosRegister`: "Kassa 1", "Kassa 2") parallel smenalarda (`PosShift`) ishlashi mumkin.
Kassirlar (`Role: CASHIER`) shaxsiy login va parollari bilan tizimga mustaqil kirib, shtrix-kod skaneri orqali mahsulot va uning variantlarini (< 1s) savatga kiritadi, qo'lda tovar yoki savat darajasida chegirma bera oladi, naqd, karta, QR va aralash to'lovlarni qabul qilib, 58mm/80mm termal cheklarni chop etadi hamda kun oxirida kassa g'aladonini sanab Z-hisobot bilan smenani yopadi.

---

## 2. Texnik Kontekst (Technical Context)

**Dasturlash Tili va Versiyalar**:
- Backend: TypeScript 5.8 / Node.js 20+
- Frontend (`miniapp-admin`): React 18, Vite, TypeScript/JavaScript, Tailwind CSS, Ant Design

**Asosiy Kutubxonalar va Qaramliklar (Primary Dependencies)**:
- Backend: NestJS 11 (`@nestjs/common`, `@nestjs/mongoose`, `@nestjs/swagger`, `class-validator`, `class-transformer`, `@nestjs/passport`, `@nestjs/jwt`), Mongoose 9.x, bcryptjs
- Frontend: React Router v6, TanStack Query (@tanstack/react-query), Lucide / React Icons, Ant Design

**Ma'lumotlar Bazasi (Storage)**:
- MongoDB (Mongoose sxemalari: `Tenant`, `PosRegister`, `PosShift`, `User` [CASHIER], `Product` [variants], `Order`, `PosRefund`)

**Sinov va Sifat Standartlari (Testing)**:
- NestJS build (`npm run build`), Linter (`npm run lint`), Vite build (`npm run build` in miniapp-admin)

**Maqsadli Platforma**:
- Linux Server / Node.js Runtime & Zamonaviy Veb Brauzerlar (Chrome, Edge, Safari)

**Loyiha Turi**:
- Multi-Tenant Modular Monolith Backend + Admin Web Dashboard & POS Terminal Frontend

**Unumdorlik Maqsadlari (Performance Goals)**:
- Shtrix-kod skanerlash va savatga qo'shish: $\le 1\text{ soniya}$
- Bitta xaridni rasmiylashtirish va chek chiqarish: $\le 15\text{ soniya}$
- POS savdosidan so'ng Mini Appda ombor qoldig'i yangilanishi: $\le 2\text{ soniya}$
- Kassa smenasini yopish va Z-hisobot shakllantirish: $\le 3\text{ soniya}$
- 100 tagacha parallel savdo amaliyotlarini overselling xatolarisiz atomik qayta ishlash

**Cheklovlar (Constraints)**:
- Online-only kassa arxitekturasi (umumiy qoldiq nomuvofiqligi va manfiy zaxira bo'lmasligi uchun)
- Standart termal chek formati (58mm va 80mm ESC/POS / CSS print)
- Tenantlararo qat'iy ma'lumotlar izolyatsiyasi (`tenantId` va `TenantScopeGuard`)
- Nasiya (qarzga sotish) v1 doirasidan chiqarilgan

---

## 3. Konstitutsiya Tekshiruvi (Constitution Check)

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Konstitutsiya Printsipi | Moslik Holati | Izoh |
|---|---|---|
| I. Modulli Arxitektura (Modular Monolith) | **PASS** | Yangi POS imkoniyatlari mustaqil `src/modules/pos/` moduli ostida va mavjud `tenant`, `product`, `order`, `user` modullariga aniq kengaytmalar sifatida joriy etiladi. |
| II. Multi-Tenancy va API Qatlamlari | **PASS** | Barcha kassa nuqtalari, smenalar, buyurtmalar `tenantId` bo'yicha qat'iy izolyatsiyalanadi. SuperAdmin, TenantAdmin va Storefront API chegaralari to'liq saqlanadi. |
| III. Tip Xavfsizligi va Qat'iy Validatsiya | **PASS** | Barcha kiruvchi so'rovlar DTO'lar (`class-validator`), TypeScript turlari va Mongoose sxemalari bilan to'liq tiplashtiriladi. |
| IV. O'zbek Tili Standarti | **PASS** | Barcha loyiha hujjatlari (`spec.md`, `plan.md`, `research.md`, `data-model.md`, `contracts`, `quickstart.md`, `tasks.md`), UI matnlari va izohlar to'liq o'zbek tilida yuritiladi. |
| V. Autentifikatsiya va Rollar Nazorati | **PASS** | Kassirlar alohida PIN emas, balki `User.role = 'CASHIER'` bilan tizimga kiradi; JWT, `RolesGuard`, `TenantScopeGuard` orqali xavfsizlik ta'minlanadi; parollar bcryptjs orqali xeshlanadi. |
| VI. Tashqi Integratsiyalar va Media | **PASS** | Do'kon logotipi va chek rekvizitlari mavjud fayl xizmatlariga (`FileService`) tayanadi. |

---

## 4. Loyiha Strukturasi (Project Structure)

### Hujjatlar (Documentation)

```text
specs/003-pos-offline-sales/
├── spec.md              # Talablar spetsifikatsiyasi (Clarification natijalari bilan)
├── plan.md              # Ushbu amalga oshirish rejasi
├── research.md          # Texnik tadqiqot va arxitektura qarorlari (Phase 0)
├── data-model.md        # Sxemalar, indekslar va holatlar diagrammasi (Phase 1)
├── quickstart.md        # Sinovdan o'tkazish va tekshirish qo'llanmasi (Phase 1)
├── contracts/           # API va UI shartnomalari (Phase 1)
│   ├── pos-admin-api.contract.md
│   ├── tenant-channel-api.contract.md
│   └── miniapp-admin-ui.contract.md
├── checklists/
│   └── requirements.md
└── tasks.md             # Ishlar ro'yxati (Keyingi bosqich)
```

### Kod Bazasi Strukturasi (Source Code Structure)

#### 1. Backend (`/home/islom/WebstormProjects/miniapp-backend`)

```text
src/
├── user/
│   ├── user.interface.ts                  # RoleUser: 'SUPER_ADMIN' | 'TENANT_ADMIN' | 'CASHIER'
│   └── user.model.ts                      # role enum, cashierPermissions
├── auth/
│   └── guards/
│       └── tenant-scope.guard.ts          # CASHIER rolini qo'llab-quvvatlash
├── modules/
│   ├── pos/                               # Yangi POS moduli
│   │   ├── dto/
│   │   │   ├── create-register.dto.ts     # Kassa nuqtasi DTO
│   │   │   ├── open-shift.dto.ts          # Smena ochish DTO (registerId bilan)
│   │   │   ├── close-shift.dto.ts         # Smena yopish DTO
│   │   │   ├── create-pos-sale.dto.ts     # Kassa savdosi DTO (chegirmalar, aralash to'lov)
│   │   │   ├── create-refund.dto.ts       # Qaytarish DTO
│   │   │   ├── update-pos-settings.dto.ts # POS sozlamalari DTO
│   │   │   └── create-cashier.dto.ts      # Kassir yaratish DTO
│   │   ├── schemas/
│   │   │   ├── pos-register.schema.ts     # Kassa apparati sxemasi
│   │   │   ├── pos-shift.schema.ts        # Kassa smenasi sxemasi
│   │   │   └── pos-refund.schema.ts       # Qaytarishlar sxemasi
│   │   ├── pos.controller.ts              # POS kassa API endpointlari
│   │   ├── pos.service.ts                 # Kassa apparatlari, smenalar, savdo va chek logikasi
│   │   └── pos.module.ts
│   ├── tenant/
│   │   ├── schemas/tenant.schema.ts       # salesChannelMode, posSettings, optional botToken
│   │   ├── super-admin.controller.ts      # salesChannelMode o'zgartirish endpointi
│   │   └── tenant.service.ts
│   ├── product/
│   │   ├── schemas/product.schema.ts      # barcode, sku, stockCount (asosiy va variantlar uchun)
│   │   ├── product.controller.ts
│   │   └── product.service.ts             # Shtrix-kod qidiruvi, atomik zaxira kamaytirish
│   └── order/
│       ├── schemas/order.schema.ts        # channel: 'pos', registerId, posShiftId, receiptNumber, discounts, paymentBreakdown
│       ├── order.controller.ts
│       └── order.service.ts               # POS savdolarini qo'llab-quvvatlash
```

#### 2. Frontend (`/home/islom/WebstormProjects/miniapp-admin`)

```text
src/
├── api/
│   ├── pos.ts                             # POS API so'rovlari (registers, shifts, sales, scan, settings, cashiers)
│   └── tenant.ts                          # Savdo kanallari so'rovlari
├── components/
│   ├── Sidebar.jsx                        # Savdo kanaliga qarab dinamik menyu (pos_only, hybrid)
│   ├── ProtectedRoute.jsx                 # Kassir roli bo'yicha marshrut himoyasi
│   └── pos/
│       ├── BarcodeScannerInput.tsx        # Shtrix-kod avtomatik tutuvchi input
│       ├── PosCart.tsx                    # Kassa savatchasi va chegirmalar
│       ├── PaymentModal.tsx               # Naqd/Karta/QR/Aralash to'lov (Nasiyasiz)
│       ├── ShiftModal.tsx                 # Kassa apparati tanlash, smena ochish va yopish (Z-report) modali
│       └── ReceiptPrintTemplate.tsx       # 58mm/80mm termal chek CSS chop etish
├── pages/
│   ├── PosTerminal.tsx                    # Kassa savdo ekrani (/app/pos)
│   ├── PosShifts.tsx                      # Kassa apparatlari bo'yicha smenalar arxivi va hisobotlar (/app/pos/shifts)
│   ├── Orders.jsx                         # Onlayn/Oflayn filtrlari va Qaytarish tugmasi
│   ├── Products.tsx / ProductForm.tsx     # Shtrix-kod, SKU va ombor zaxirasini kiritish
│   ├── Settings.jsx                       # POS sozlamalari, kassa apparatlari va kassirlar yorlig'i
│   └── TenantDetail.tsx                   # SuperAdmin uchun savdo kanallari tanlovi
└── App.jsx                                # Yangi /app/pos va /app/pos/shifts marshrutlari
```

---

## 5. Bosqichlar va Natijalar (Phases & Deliverables)

- **Phase 0 (Tadqiqot)**: `research.md` (Savdo kanallari, Kassa apparatlari va parallel smenalar, Kassirlar RBAC, Mahsulot variantlari va shtrix-kodlar, Zaxira ziddiyatsizligi, Qo'lda chegirmalar, Termal chop etish). -> **TUGALLANGAN**
- **Phase 1 (Dizayn va Shartnomalar)**: 
  - `data-model.md` -> **TUGALLANGAN**
  - `contracts/pos-admin-api.contract.md` -> **TUGALLANGAN**
  - `contracts/tenant-channel-api.contract.md` -> **TUGALLANGAN**
  - `contracts/miniapp-admin-ui.contract.md` -> **TUGALLANGAN**
  - `quickstart.md` -> **TUGALLANGAN**
- **Re-evaluate Constitution Check**: Barcha loyihalash hujjatlari ko'rib chiqildi, qat'iy tip xavfsizligi, o'zbek tili standarti, multi-tenancy va xavfsizlik talablariga to'liq javob beradi. Gate muvaffaqiyatli o'tildi.

---

## 6. Murakkablik Monitoringi (Complexity Tracking)

*Hech qanday konstitutsiya buzilishi yoki asossiz murakkablik mavjud emas. Barcha arxitektura printsiplariga to'liq rioya qilindi.*
