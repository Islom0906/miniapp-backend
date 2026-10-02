# Feature Specification: GET va GET by ID So'rovlarini Optimallashtirish va Tezligini Oshirish

**Feature Branch**: `002-optimize-get-queries`

**Created**: 2026-10-02

**Status**: Draft

**Input**: User description: "har bir get getbyid sorovlarini tekshirib tezligini oshirish kerak aggregation orqali qilish kerak sorovlar tezligi 1sekundan oshmasin, 0.5 sekund qilish kerak iloji boricha optimallashtirish kerak"

## Clarifications

### Session 2026-10-02

- Q: Do'kon sozlamalari (`/init`), kategoriyalar va bannerlar kabi umumiy ma'lumotlar so'rovlari uchun In-Memory kesh qo'shilsinmi yoki faqat MongoDB darajasida optimallashtirilsinmi? → A: Faqat MongoDB darajasida optimallashtirish (Option B): Qo'shimcha kesh qatlami kiritilmaydi, barcha tezlik MongoDB Aggregation quvurlari va to'g'ri indekslar orqali ta'minlanadi.
- Q: Qidiruvda so'z bo'lagi ("sam" -> "Samsung") orqali qidirish qanday ta'minlansin? → A: Qisman qidiruv (substring/prefix) qo'llab-quvvatlanadi: `tenantId` bo'yicha indekslangan `$match` quvuri orqali qamrab olinib, `tenantId` + `title`/`search` kompozit indekslari yordamida tezkor bajariladi.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Storefront (Mijozlar) Ma'lumotlarini Yuqori Tezlikda Yuklash (Priority: P1)

Telegram Mini App orqali do'konga kirgan mijoz mahsulotlar ro'yxati, kategoriyalar, bannerlar, mahsulot tafsilotlari (ID bo'yicha) va o'z savatchasi/profil ma'lumotlarini hech qanday sezilarli kutishlarsiz (maksimal 500ms ichida) ko'rishi kerak.

**Why this priority**: Mijozlar tajribasi (UX) va konversiya to'g'ridan-to'g'ri ilova tezligiga bog'liq. Sekin ochiladigan katalog xaridordan voz kechishga olib keladi.

**Independent Test**: Storefront katalogi va mahsulot detallari so'rovlarini yuborib, javob qaytish tezligini va to'liq ma'lumotlar to'g'ri jamlangan holda qaytayotganini mustaqil tekshirish mumkin.

**Acceptance Scenarios**:

1. **Given** Mijoz Telegram Mini App do'kon katalogini ochganda, **When** mahsulotlar ro'yxati (filtrlash/sahifalash bilan) yoki bitta mahsulot ID bo'yicha so'ralganda, **Then** tizim 500ms (0.5 soniya) ichida to'liq bog'langan ma'lumotlarni qaytaradi.
2. **Given** Do'kon bosh sahifasi yuklanganda, **When** kategoriyalar, bannerlar va do'kon sozlamalari (`/init` va boshqalar) so'ralganda, **Then** barcha GET so'rovlari 500ms dan oshmagan vaqtda muvaffaqiyatli bajariladi.

---

### User Story 2 - Do'kon Administratori (Tenant Admin) Boshqaruvida Ro'yxatlar va Tafsilotlarni Tezkor Yuklash (Priority: P1)

Do'kon admini o'z admin panelida yuzlab/minglab mahsulotlar, buyurtmalar, mijozlar va kategoriyalar ro'yxatini ko'rishda, qidirishda hamda har bir elementning batafsil sahifasiga kirganda ma'lumotlar bir zumda ochilishi kerak.

**Why this priority**: Administrator har kuni tizim bilan ishlaydi; ro'yxatlar va ID bo'yicha ma'lumot olish sekinlashsa, buyurtmalarni qayta ishlash va mahsulotlarni boshqarish operatsion samaradorligi tushib ketadi.

**Independent Test**: Tenant Admin paneli orqali buyurtmalar, mahsulotlar va mijozlar ro'yxati hamda ID bo'yicha GET so'rovlarini yuborib, ijro vaqtini o'lchash orqali tekshirish mumkin.

**Acceptance Scenarios**:

1. **Given** Tenant admin mahsulotlar yoki buyurtmalar ro'yxatini filtrlash yoki sahifalash orqali so'raganda, **When** GET so'rovi yuborilganda, **Then** so'rov 500ms ichida kerakli bog'liqliklari (masalan, mijoz ma'lumotlari, kategoriya nomlari) bilan to'liq qaytadi.
2. **Given** Tenant admin ma'lum bir buyurtma yoki mahsulot ID bo'yicha ma'lumotini ochganda, **When** GET by ID so'rovi yuborilganda, **Then** tizim 300ms–500ms oralig'ida barcha ichki bog'liq detallarni to'liq taqdim etadi.

---

### User Story 3 - Super Admin Tizim Boshqaruvi va Monitoring So'rovlarini Tezlashtirish (Priority: P2)

Tizim bosh ma'muri barcha do'konlar (tenantlar), ularning kartalari va umumiy platforma holatini kuzatganda, barcha GET ma'lumotlari kechikishlarsiz yuklanishi kerak.

**Why this priority**: Tizim kengayib, do'konlar soni oshgan sari global ma'lumotlarni jamlab olish sekinlashmasligi kerak.

**Independent Test**: `/api/super-admin/tenants` va unga bog'liq GET so'rovlarini chaqirib, tezlikni tekshirish orqali tasdiqlanadi.

**Acceptance Scenarios**:

1. **Given** Super admin tenantlar ro'yxatini yoki muayyan tenant tafsilotlarini so'raganda, **When** so'rov yuborilganda, **Then** natija 500ms ichida qaytadi.

---

### User Story 4 - Dashboard va Analitika So'rovlarini Tezkor Agregatsiya Qilish (Priority: P2)

Admin va menejerlar dashboard statistikasini, ommabop qidiruv so'rovlarini va eng ko'p sotilgan mahsulotlarni ko'rganda, og'ir hisob-kitoblar so'rov vaqtini 1 soniyadan oshirmasligi, optimal holatda 500ms ichida qaytishi kerak.

**Why this priority**: Analitika va statistik so'rovlar ko'p sonli yozuvlarni qamrab olgani uchun eng sekin ishlaydigan nuqtalar hisoblanadi.

**Independent Test**: Dashboard statistikasi va ommabop qidiruvlar GET so'rovlarini yuborib, ijro vaqtini o'lchash.

**Acceptance Scenarios**:

1. **Given** Dashboard statistikasi yoki ommabop mahsulotlar sahifasi ochilganda, **When** GET so'rovi amalga oshirilganda, **Then** barcha agregatsiya hisoblari 500ms ichida qaytadi (og'ir yuklama ostida maksimal 1 soniya).

---

### Edge Cases

- Ma'lumotlar bazasida minglab yozuvlar mavjud bo'lganda sahifalash (pagination) va saralash (sorting) bilan so'rov yuborilganda kutilmagan sekinlashuvlar bo'lmasligi.
- Bir nechta bog'langan jadvallar (kategoriya, sharhlar, mijozlar, do'kon parametrlari) bitta so'rovda jamlanganda (lookup / populate o'rniga agregatsiya) xotira va vaqt sarfi oshib ketmasligi.
- Qidiruv natijalari bo'sh bo'lganda yoki mavjud bo'lmagan ID yuborilganda tizim zudlik bilan (<100ms) to'g'ri 404 yoki bo'sh ro'yxat qaytarishi.
- Bir vaqtning o'zida ko'plab parallel GET so'rovlari kelganda javob qaytarish vaqti 1 soniyadan oshmasligi.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Barcha mavjud modullardagi (product, category, order, client, banner, tenant, dashboard, comment, partner, basket) barcha ro'yxatni olish (`GET /`) va ID bo'yicha olish (`GET /:id`) so'rovlari audit qilinishi va optimallashtirilishi SHART.
- **FR-002**: Ko'p bosqichli yoki bir nechta alohida so'rovlar orqali ma'lumot yig'ish o'rniga, ma'lumotlar bazasining bitta optimallashgan agregatsiya quvuri (aggregation pipeline) orqali yagona so'rovda qaytarilishi SHART.
- **FR-003**: Har bir GET ro'yxat so'rovi majburiy yoki standart chegaralangan sahifalash (limit, skip/page) va faqat kerakli maydonlarni proyeksiyalash (projection) imkoniyatiga ega bo'lishi SHART.
- **FR-004**: GET by ID so'rovlari barcha bog'liq bo'lgan ma'lumotlarni (masalan, mahsulotning kategoriyasi, sharhlar statistikasi, tenant ma'lumotlari) to'g'ridan-to'g'ri agregatsiyada jamlab, to'liq obyekt sifatida qaytarishi SHART.
- **FR-005**: Tenant izolyatsiyasi qat'iy saqlanishi kerak: har bir agregatsiya so'rovining dastlabki bosqichidayoq `$match` orqali tegishli `tenantId` bo'yicha qat'iy filtrlash bajarilishi SHART.
- **FR-006**: So'rovlar javobi avvalgi API kontraktlari (response DTO / interfeyslar) bilan 100% mos bo'lishi va mavjud frontend/klientlar uchun hech qanday o'zgarishsiz ishlashi SHART.
- **FR-007**: Barcha tez-tez filtrlanadigan, saralanadigan va qidiriladigan maydonlar (`tenantId`, `status`, `createdAt`, `categoryId`, `price` va b.) uchun kerakli indekslar mavjudligi ta'minlanishi SHART.
- **FR-008**: Barcha bog'lanuvchi va populate / `$lookup` qilinadigan xorijiy kalitlar (`productId`, `categoryId`, `clientId`, `orderId`, `tenantId`, `bannerId` va b.) uchun tegishli kolleksiyalarda qat'iy indekslar (single & compound indexes) yaratilishi SHART.
- **FR-009**: Ko'p do'konli (multi-tenant) tizim talablaridan kelib chiqib, `tenantId` bilan birgalikdagi kompozit indekslar (compound index, masalan: `{ tenantId: 1, createdAt: -1 }`, `{ tenantId: 1, status: 1 }`, `{ tenantId: 1, categoryId: 1 }`) joriy etilishi SHART.
- **FR-010**: Mongoose sxemalarida indekslar deklarativ tarzda (`@Prop({ index: true })` yoki `Schema.index(...)`) to'g'ri biriktirilgan bo'lishi va server ishga tushganda yoki migratsiya orqali avtomatik yaratilishi ta'minlanishi SHART.

### Key Entities

- **Read Query Contract**: Har bir modul uchun optimallashtirilgan ro'yxat va ID bo'yicha ma'lumot taqdim etuvchi tuzilma (items, totalCount, page, limit).
- **Aggregation Pipeline Spec**: Har bir o'qish nuqtasi uchun filtrlash, bog'lash, hisoblash va formatlash bosqichlarini o'z ichiga olgan agregatsiya modeli.
- **Database Index Definition**: Har bir kolleksiya uchun tezlikni kafolatlovchi yagona (single) va kompozit (compound) indekslar to'plami.
- **Tenant Scope Filter**: Multi-tenancy xavfsizligini ta'minlovchi do'kon identifikatori filtri.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Barcha standart GET va GET by ID so'rovlarining o'rtacha javob berish vaqti 500 millisekunddan (0.5 soniya) oshmasligi SHART.
- **SC-002**: Yuqori yuklama yoki katta hajmdagi ma'lumotlar mavjud bo'lganda ham hech bir GET so'rovining bajarilish vaqti 1.0 soniyadan oshmasligi SHART.
- **SC-003**: Avvalgi ketma-ket (N+1) so'rovlar va ortiqcha populate operatsiyalari o'rniga yagona agregatsiya orqali bazaga bo'lgan umumiy so'rovlar soni kamida 60% ga qisqarishi SHART.
- **SC-004**: Barcha so'rovlar va `$lookup` bog'lanishlari to'liq indekslardan foydalanishi (`IXSCAN`), butun kolleksiyani to'liq skanerlash (`COLLSCAN`) holatlari bartaraf etilishi SHART.
- **SC-005**: Barcha API o'qish nuqtalari uchun mavjud testlar va integratsiyalar regressiyasiz 100% muvaffaqiyatli ishlashi SHART.

## Assumptions

- Tizim MongoDB / Mongoose bazasida ishlaydi va agregatsiya quvurlari (`aggregate`) hamda indekslar to'liq qo'llab-quvvatlanadi.
- API javob formati o'zgarmaydi, faqat ichki ma'lumot olish usuli va tezligi yaxshilanadi.
- Ma'lumotlar bazasida zarur maydonlar va xorijiy kalitlar uchun indekslar yaratiladi.
- O'qish so'rovlari paytida biznes-mantiq va ruxsatlar (tenant izolyatsiyasi, rollar) buzilmasdan saqlanadi.
