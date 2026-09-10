<!--
Sync Impact Report:
- Version change: Initial Template → 1.0.0
- List of modified principles:
  - [PRINCIPLE_1_NAME] → I. Modulli Arxitektura va Tizim Strukturasi (Modular Monolith)
  - [PRINCIPLE_2_NAME] → II. Multi-Tenancy va API Qatlamlari (Tenant Isolation)
  - [PRINCIPLE_3_NAME] → III. Tip Xavfsizligi va Qat'iy Validatsiya (Type Safety & Validation)
  - [PRINCIPLE_4_NAME] → IV. O'zbek Tilida Muloqot va Hujjatlashtirish (Uzbek Language Standard)
  - [PRINCIPLE_5_NAME] → V. Autentifikatsiya va Rollar Nazorati (Auth & Security)
  - Qo'shilgan: VI. Tashqi Integratsiyalar va Media Boshqaruvi (Integrations & Storage)
- Added sections:
  - Texnologiyalar Steki va Cheklovlar
  - Ishlash Jarayoni va Sifat Standartlari
- Removed sections: None
- Follow-up TODOs: None
-->

# miniapp-backend Konstitutsiyasi

Ushbu hujjat `miniapp-backend` loyihasining asosiy arxitektura, rivojlantirish, xavfsizlik va muloqot standartlarini belgilovchi bosh qonundir.

## Asosiy Printsiplar (Core Principles)

### I. Modulli Arxitektura va Tizim Strukturasi (Modular Monolith)
Barcha yangi imkoniyatlar NestJS doirasida `src/modules/` ostida mustaqil modul sifatida shakllantirilishi SHART.
- Har bir modul o'zining `controller`, `service`, `schemas` (Mongoose), `dto` qismlariga ega bo'lishi va `app.module.ts` orqali ulanishi kerak.
- Alohida umumiy xizmatlar (`auth`, `file`, `user`, `common`, `config`, `utils`) o'z vazifalariga ko'ra ajratilgan bo'lishi va keraksiz o'zaro to'g'ridan-to'g'ri bog'liqliklar yuzaga kelmasligi lozim.

### II. Multi-Tenancy va API Qatlamlari (Tenant Isolation)
Loyiha ko'p do'konli (multi-tenant) arxitekturaga asoslangan bo'lib, 3 ta API qatlamiga qat'iy bo'linishi SHART:
1. **Super Admin API (`/api/super-admin/...`)**: Tizim bo'yicha global boshqaruv va tenantlarni nazorat qilish.
2. **Tenant Admin API (`/api/tenant-admin/...`)**: Har bir do'kon/ijarachining o'ziga tegishli mahsulot, kategoriya, buyurtma va sozlamalarni boshqarish (Tenant scope guard orqali izolyatsiya qilinadi).
3. **Storefront API (`/api/v1/store/...`)**: Telegram Mini App mijozlari uchun ochiq/mijoz darajasidagi xizmatlar.
- Har bir so'rovda tegishli tenant ma'lumotlari izolyatsiyasi to'liq ta'minlanishi shart.

### III. Tip Xavfsizligi va Qat'iy Validatsiya (Type Safety & Validation)
Barcha kiruvchi so'rovlar (Request body, query, param) DTO'lar orqali `class-validator` va `class-transformer` bilan to'liq tekshirilishi SHART.
- Global `ValidationPipe` (`whitelist: true`, `forbidNonWhitelisted: true`, `transform: true`) talablariga rioya qilinishi lozim.
- Mongoose modellari `@Prop()` dekoratorlari va TypeScript interfeyslari orqali to'liq tiplashtirilishi kerak.

### IV. O'zbek Tilida Muloqot va Hujjatlashtirish (Uzbek Language Standard)
Barcha loyiha hujjatlari (`.md` fayllar, spec, plan, tasks, walkthrough) va chatdagi muloqot to'liq o'zbek tilida olib borilishi SHART.
- Kod izohlari, tushuntirishlar, loyiha holati hisobotlari va vazifalar tavsifi o'zbek tilida aniq va lo'nda yoziladi.

### V. Autentifikatsiya va Rollar Nazorati (Auth & Security)
Xavfsizlik va ruxsatlar tizimi JWT va Passport strategiyalari orqali boshqarilishi SHART.
- Super Admin, Tenant Admin va Client (Mijoz) rollari qat'iy ajratilgan guard'lar (`RolesGuard`, `JwtAuthGuard`, `TenantGuard`) orqali himoyalanishi lozim.
- Parollar xeshlanishi (`bcryptjs`) va maxfiy kalitlar faqat `.env` orqali boshqarilishi shart.

### VI. Tashqi Integratsiyalar va Media Boshqaruvi (Integrations & Storage)
Tashqi xizmatlar (Telegram Bot/Mini App, Google GenAI, Socket.io) va statik fayllar markazlashgan modullar orqali boshqarilishi SHART.
- Media fayllar `FileService` orqali xavfsiz saqlanadi, hajmi va formati tekshiriladi (masalan, rasmlar max 5MB).
- Telegram bot hodisalari `nestjs-telegraf` orqali asinxron va barqaror qayta ishlanishi lozim.

## Texnologiyalar Steki va Cheklovlar

- **Asosiy freymvork**: NestJS 11 + Express
- **Til**: TypeScript (strict typing)
- **Ma'lumotlar bazasi**: MongoDB + Mongoose 9.x
- **Migratsiyalar**: `migrate-mongo`
- **Real-vaqt aloqa**: Socket.io (`@nestjs/websockets`)
- **Hujjatlashtirish**: Swagger / OpenAPI (`@nestjs/swagger`)

## Ishlash Jarayoni va Sifat Standartlari

- Har qanday yangi funksionallik qo'shilishidan oldin loyiha strukturasi va mavjud modullar bilan integratsiyasi tahlil qilinadi.
- Kod bazasi o'zgarishlaridan so'ng loyihaning xatosiz yig'ilishi (`npm run build`) va linter qoidalariga (`npm run lint`) mos kelishi shart.
- Keraksiz kod takrorlanishiga yo'l qo'yilmaydi (DRY printsiplari).

## Boshqaruv (Governance)

1. Ushbu Konstitutsiya loyihadagi barcha arxitektura, kodlash va boshqaruv qarorlaridan ustun turadi.
2. Har qanday o'zgartirish yoki yangi printsip kiritilishi Konstitutsiyaga tuzatish kiritish orqali amalga oshiriladi va versiya yangilanadi.
3. Versiyalash qoidasi (Semantic Versioning):
   - **MAJOR**: Arxitektura yoki printsiplarni bekor qilish / tubdan o'zgartirish.
   - **MINOR**: Yangi printsip yoki bo'lim qo'shish.
   - **PATCH**: Aniqlovchi tushuntirishlar, imlo yoki uslubiy tuzatishlar.

**Version**: 1.0.0 | **Ratified**: 2026-09-09 | **Last Amended**: 2026-09-09
