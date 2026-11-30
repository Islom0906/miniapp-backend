# Feature Specification: Ko'p tilli kontent, avtomatik tarjima va bazaviy migratsiya (Multilingual Content, Auto-Translation & Migrations)

**Feature Branch**: `004-multilingual-auto-translation`

**Created**: 2026-10-31

**Status**: Draft

**Input**: User description: "google-translate-api-x yordami auto tarjimani yolga qoyish kerak uning uchun avval textlarini ru va en qoshib ber misol uchun title bo'lsa qoshimcha title_ru title_uz bolishi kerak tarjima qilinadigan text fieldlarga hammasiga qoshib ber default shunda uz boladi, lekin reqiuired bolishi kerakm, faqat default ozi required bolishi kerak, va frontendga yani miniapp ga chiqarib berilgan endpointlarga query orqali til sorash kerak boladi, uz ru en qilib shu jonatga qarab javob qaytarasan misol uchun agar ru sorasa title_ru jonatmaysan shuni title qilib jonatasan shunda frontendda hech qanday ozgarish bolmaydi shunchaki endpointlarga query qoshib qoyadi bu json qayta render qilish judda tez bolishi kerak umumiy sorov javobi 0.5 sekund dan oshmasin buning uchun aggregate foydalan, miniapp-admin da ham yolga qoyib ber bunda userga default inputlar korsatiladi yani uz inputlar keyin yuqorida tarjima qilasanmi degan button turadi bosilgan default inputga kiritilgan textlarni ru va uz inputlarga tarjima qilib paydo qilinadi, va tekshirib xatolar bo'lsa togirlar post yokida put qiladi, shu taraf ham frontend inobatga olish kerak boladi, bazadagi bor mahsulotga kerakli fieldlarni qoshish uchun migrations folderda migration file yaratish kerak boladi faqat product emas, banner,category, modellariga ham shu logikani birdaniga qollash kerak boladi"

## Clarifications

### Session 2026-10-31

- Q: Ko'p tilli tarjima va maydonlar faqat asosiy matn maydonlariga (`title`, `text`, `name`, `description`) taalluqlimi yoki mahsulot variantlari, opsiyalari va kategoriya filtrlarini ham qamrab oladimi? → A: To'liq ko'p tilli (Option B): Asosiy matnlar bilan birga `ProductOption` (`name`, `values`) va `CategoryFilter` (`key`, `values`) ham to'liq ko'p tilli maydonlar va avtomatik tarjimaga ega bo'ladi.
- Q: Bazadagi mavjud mahsulotlar, kategoriyalar va bannerlarni migratsiya qilganda, ularning yangi `_ru` va `_en` maydonlari qanday qiymatlar bilan to'ldirilishi kerak? → A: Bo'sh/Null initsializatsiya (Option A): Yangi `_ru` va `_en` maydonlari sukut bo'yicha `null` qilib initsializatsiya qilinadi, API so'rovlarida tarjima qilinmaguncha avtomatik `uz` matniga qaytiladi (fallback) va adminlar kerak bo'lganda admin paneldan tarjimani bosib saqlaydi.
- Q: Mini App storefront qidiruvida (`q` yoki `search` parametri) mahsulotlar qaysi til maydonlari bo'yicha qidirilishi kerak? → A: Barcha tillar bo'yicha universal qidiruv (Option A): Qidiruv so'zi bir vaqtning o'zida `title`, `title_ru`, `title_en` va tavsif maydonlari bo'yicha qidiriladi, natijalar tanlangan til formatida qaytariladi.
- Q: Admin panel uchun avtomatik tarjima xizmati backendda qanday API arxitekturasi asosida tashkil etilishi kerak? → A: Yagona markazlashgan servis/endpoint (Option A): Barcha modullar uchun yagona umumiy `POST /api/tenant-admin/translate` endpointi tashkil etiladi, u bir nechta matn va massivlarni bir vaqtning o'zida qabul qilib, `ru` va `en` tillariga to'liq paketli tarjima qilib beradi.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Admin panelda avtomatik tarjima va ko'p tilli boshqaruv (Priority: P1)

Do'kon administratori mahsulot (Product), toifa (Category) yoki banner (Banner) yaratish/tahrirlash jarayonida asosiy ma'lumotlarni o'zbek tilida kiritadi. Shundan so'ng u "Tarjima qilish" tugmasini bosganda, admin frontend markazlashgan `POST /api/tenant-admin/translate` endpointiga matnlar to'plamini yuboradi va tizim kiritilgan barcha matnli maydonlarni (mahsulot nomi va tavsifi, variant/opsiya nomlari va qiymatlari, kategoriya nomi va filtrlari, banner sarlavhasi va tavsifi) bir vaqtning o'zida rus va ingliz tillariga avtomatik tarjima qilib beradi. Administrator natijalarni ko'rib chiqadi, xatoliklar bo'lsa qo'lda tuzatadi va saqlaydi.

**Why this priority**: Administratorlar uchun bir nechta tillarda qo'lda matn yozish juda katta vaqt oladi. Barcha asosiy kontent va filtr modellarini (Product, Category, Banner) bitta markaziy servis orqali tarjima qilish kontent yaratish jarayonini tezlashtiradi va tizim arxitekturasini sodda ushlab turadi.

**Independent Test**: Admin panelda yangi mahsulot (opsiyalari bilan) yoki kategoriya (filtrlari bilan) kiritish formasida faqat o'zbekcha maydonlar to'ldirilib, "Tarjima qilish" bosiladi; yagona tarjima endpointi chaqirilib rus va ingliz maydonlariga tarjimalar to'liq tushgach, saqlash (POST/PUT) amalga oshiriladi va barcha tillar saqlangani tekshiriladi.

**Acceptance Scenarios**:

1. **Given** administrator mahsulot, toifa yoki banner qo'shish formasida bo'lganda, **When** u asosiy o'zbekcha matn maydonlarini (jumladan opsiyalar va filtrlarni) to'ldirib, "Tarjima qilish" tugmasini bossa, **Then** tizim umumiy tarjima endpointi orqali tegishli rus (`ru`) va ingliz (`en`) maydonlariga avtomatik tarjima qilingan matnlarni to'ldiradi.
2. **Given** avtomatik tarjima natijalari shakllantirilganda, **When** administrator matnlarni ko'rib chiqib, o'zgartirishlar kiritsa va saqlasa, **Then** tizim administrator tomonidan tahrirlangan matnlarni saqlaydi.
3. **Given** administrator mavjud mahsulot/kategoriya/bannerni tahrirlayotganda, **When** o'zbekcha matnni yangilab qayta tarjima tugmasini bossa, **Then** rus va ingliz maydonlari yangilangan matn asosida yangidan tarjima qilinadi.

---

### User Story 2 - Telegram Mini App mijozlariga tanlangan tilda kontent taqdim etish va ko'p tilli qidiruv (Priority: P1)

Telegram Mini App xaridori ilovani ochganda yoki tilni (o'zbek, rus, ingliz) tanlaganda, tizim barcha mahsulotlar (nomi, tavsifi, opsiyalari), kategoriyalar (nomi, filtrlari) va bannerlarni aynan tanlangan tilda qaytaradi. Mijoz qidiruv paneliga istalgan tilda so'z kiritganda, tizim barcha tillardagi nomlar bo'yicha qidirib, natijalarni tanlangan tilda taqdim etadi. Frontend strukturasi buzilmasligi uchun maydon nomlari (masalan: `title`, `name`, `text`, `description`, `options.name`, `options.values`, `filters.key`, `filters.values`) o'zgarishsiz qoladi va javob ichida alohida `title_ru` yoki `name_en` kabi qo'shimcha prefikslar chiqmaydi.

**Why this priority**: Mijozlarga o'z ona tilida to'liq interfeys va ko'p tilli aqlli qidiruv orqali qulay xarid imkoniyati yaratiladi. Shuningdek, mavjud frontend ilovasi arxitekturasini qayta yozmasdan, barcha API chaqiruvlarida bir xil ma'lumot tuzilmasi saqlanadi.

**Independent Test**: Mijoz ilovasidan `?lang=ru` parametri bilan mahsulotlar va toifalar filtrlari so'ralganda, natijadagi `title`, `options` va `filters` maydonlarida rus tilidagi tarjima chiqishi, o'zbekcha so'z bilan qidirganda ham natija topilishi va qo'shimcha `_ru` prefiksli maydonlar bo'lmasligi tekshiriladi.

**Acceptance Scenarios**:

1. **Given** mijoz ilovasi mahsulotlar ro'yxatini `?lang=ru` parametri bilan so'raganda, **When** server javob qaytarsa, **Then** mahsulotlarning `title`, `text` va `options` maydonlarida rus tilidagi matnlar standart formatda aks etadi.
2. **Given** xaridor qidiruv maydoniga ruscha yoki o'zbekcha so'z kiritganda, **When** tizim qidiruvni amalga oshirsa, **Then** barcha til maydonlari (`title`, `title_ru`, `title_en`) tekshirilib, mos mahsulotlar tanlangan tilda ko'rsatiladi.
3. **Given** mijoz ilovasi bannerlar yoki kategoriyalarni `?lang=en` parametri bilan so'raganda, **When** server javob qaytarsa, **Then** bannerlar, kategoriya nomlari va filtrlari ingliz tilidagi matnlar bilan aks etadi.
4. **Given** mijoz ilovasi til parametrini ko'rsatmaganda (`?lang` mavjud emas), **When** server so'rovni qabul qilsa, **Then** tizim sukut bo'yicha asosiy (o'zbek) tildagi ma'lumotlarni qaytaradi.

---

### User Story 3 - Bazadagi mavjud ma'lumotlarni xavfsiz migratsiya qilish (Priority: P2)

Tizimda avvaldan mavjud bo'lgan mahsulotlar, kategoriyalar va bannerlar ma'lumotlar bazasida saqlanib turibdi. Tizim administratori migratsiya skriptini ishga tushirganda, mavjud barcha yozuvlarga yangi ko'p tilli maydonlar `null` qiymat bilan tezkor va xavfsiz qo'shiladi, tashqi API cheklovlariga uchramasdan mavjud o'zbekcha matnlar to'liq saqlanib qoladi.

**Why this priority**: Mavjud ishlab turgan do'konlar va mijozlar ma'lumotlari yangi funksionallik qo'shilganda yo'qolmasligi, migratsiya tezkor va xavf-xatarsiz o'tishi shart.

**Independent Test**: Migratsiya skripti (`npm run migrate:up` yoki ekvivalenti) ishga tushiriladi va bazadagi eski yozuvlar tekshirilganda yangi ko'p tilli maydonlar `null` qilib kiritilganligi hamda eski ma'lumotlar o'z o'rnida turganligi tasdiqlanadi.

**Acceptance Scenarios**:

1. **Given** ma'lumotlar bazasida eski tuzilmadagi mahsulotlar, toifalar va bannerlar mavjud bo'lganda, **When** migratsiya ishga tushirilsa, **Then** barcha yozuvlarga yangi til maydonlari `null` qiymat bilan bir zumda qo'shiladi va mavjud o'zbekcha matnlar o'zgarmasdan saqlanadi.
2. **Given** migratsiya yakunlangandan so'ng, **When** mijoz ilovasi orqali `?lang=ru` so'rovi yuborilsa, **Then** tarjima qilinmagan yozuvlar avtomatik tarzda mavjud o'zbekcha matnlar bilan javob qaytaradi.

---

### User Story 4 - Tarjima mavjud bo'lmaganda zaxira tilga qaytish (Fallback) (Priority: P2)

Agar biror mahsulot (yoki uning opsiyalari), toifa (yoki uning filtrlari) yoki banner uchun rus yoki ingliz tili maydoni to'ldirilmagan bo'lsa (bo'sh qolgan yoki `null` bo'lsa), xaridor ushbu tilni tanlagan taqdirda ham unga bo'shliq yoki xato o'rniga sukut bo'yicha asosiy (o'zbek) tildagi matn ko'rsatiladi.

**Why this priority**: Yangi yoki to'liq tarjima qilib ulgurilmagan tovarlar va filtrlar mijozlar ko'ziga bo'sh yoki tushunarsiz ko'rinishining oldini oladi.

**Independent Test**: Ruscha tarjimasi yo'q bo'lgan toifa filtri `?lang=ru` bilan ochilganda, uning `key` va `values` qiymatlarida o'zbekcha qiymatlar aks etishi tekshiriladi.

**Acceptance Scenarios**:

1. **Given** mahsulotning `title_ru` maydoni `null` yoki bo'sh bo'lsa, **When** xaridor `?lang=ru` so'rovi bilan kelsa, **Then** mahsulot nomida uning asosiy o'zbekcha `title` qiymati qaytariladi.
2. **Given** kategoriya filtrining `values_en` maydoni to'ldirilmagan bo'lsa, **When** mijoz `?lang=en` so'rovini yuborsa, **Then** filtr qiymatlarida asosiy o'zbekcha ro'yxat qaytadi.

---

### User Story 5 - Admin panelda qo'lda ko'p tilli tahrirlash (Priority: P3)

Administrator avtomatik tarjimadan foydalanmagan holda ham rus va ingliz maydonlariga o'zining shaxsiy matnlarini kiritishi yoki xohlagan vaqtda istalgan til maydonini mustaqil tahrirlashi mumkin.

**Why this priority**: Brend nomlari, texnik atamalar va maxsus jargonlarni to'g'ri ifodalash uchun mutaxassisning qo'lda tuzatish kiritishi zarur.

**Independent Test**: Admin panelda avtomatik tarjima tugmasini bosmasdan, `title_ru` va `title_en` maydonlariga qo'lda matn yozib saqlash va tekshirish.

**Acceptance Scenarios**:

1. **Given** administrator yangi mahsulot yoki kategoriya kiritayotganda, **When** u `title_ru` maydoniga to'g'ridan-to'g'ri matn yozib saqlasa, **Then** tizim ushbu matnni ruscha nom sifatida qabul qiladi.

---

### Edge Cases

- **Tarjima xizmati javob bermasligi yoki tarmoq xatosi**: Agar tashqi tarjima xizmati vaqtinchalik ishlamay qolsa, admin formasi ishdan chiqmasligi, qulay xatolik xabari ko'rsatilishi va kiritilgan asosiy matnlar o'chib ketmasligi kerak.
- **Qo'llab-quvvatlanmaydigan yoki noto'g'ri til parametri**: Agar mijoz so'rovida `?lang=fr` yoki `?lang=unknown` kabi belgilanmagan til kelsa, tizim xato bermasdan sukut bo'yicha asosiy til (`uz`) ma'lumotlarini taqdim etadi.
- **Maxsus belgilar, HTML va emoji matnlar**: Tavsiflarda formatlangan qatorlar, tinish belgilari yoki emoji bo'lsa, avtomatik tarjima ularning tuzilishini buzmasligi lozim.
- **Bazaviy migratsiyani qayta ishga tushirish (Idempotency)**: Agar migratsiya fayli qayta ishga tushirilsa yoki avval qo'shilgan maydonlar bo'lsa, mavjud ma'lumotlar ustidan yozilib ketmasligi yoki xatolik bermasligi kerak.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Tizim tarjima qilinadigan barcha asosiy modellar (`Product`, `Category`, `Banner`) hamda ularning ichki matnli tarkibiy qismlari (`ProductOption` nomi va qiymatlari, `CategoryFilter` kaliti va qiymatlari) uchun 3 ta tilni to'liq qo'llab-quvvatlashi SHART: `uz` (o'zbek - asosiy), `ru` (rus), `en` (ingliz).
- **FR-002**: Tizimda faqat asosiy til (`uz`) maydonlari majburiy (`required`) bo'lishi, qo'shimcha tillar (`ru`, `en`) esa ixtiyoriy (`optional`) bo'lishi SHART.
- **FR-003**: Backend admin qatlami uchun yagona umumiy `POST /api/tenant-admin/translate` endpointi taqdim etilishi SHART. Ushbu endpoint barcha matnlar va massivlarni (nomlar, tavsiflar, opsiyalar, filtrlar) bir vaqtda qabul qilib, ularni `ru` va `en` tillariga paketli (batch) tarjima qilib berishi SHART.
- **FR-004**: Admin panel interfeysida standart holatda asosiy (o'zbek) tildagi kiritish maydonlari ko'rsatilishi va bitta bosish orqali barcha maydonlarni tarjima qiluvchi harakat ("Tarjima qilish") taqdim etilishi SHART.
- **FR-005**: Avtomatik tarjima amalga oshirilgandan so'ng, admin panel foydalanuvchiga tarjima qilingan rus va ingliz matnlarini (jumladan opsiyalar va filtrlarni) alohida kiritish maydonlarida tahrirlash imkonini berishi SHART.
- **FR-006**: Mijozlar (Storefront / Mini App) uchun barcha o'qish (GET) so'rovlarida ixtiyoriy til parametri (`lang`: `uz`, `ru`, `en`) qabul qilinishi SHART.
- **FR-007**: Mijoz so'ragan tilga asosan, tizim tegishli til maydonini asosiy kalit nomi ostida (masalan: `title_ru` o'rniga `title`, `name_en` o'rniga `name`, `text_ru` o'rniga `text`, `description_ru` o'rniga `description`, `options.name_ru` o'rniga `options.name`) shakllantirib javob qaytarishi SHART.
- **FR-008**: Mijoz ilovasiga yuboriladigan yakuniy ma'lumotlar to'plamida qo'shimcha til prefikslari (`title_ru`, `title_en` va h.k.) chiqarilmasligi, frontend bilan 100% moslik saqlanishi SHART.
- **FR-009**: Agar mijoz so'ragan tildagi maydon qiymati mavjud bo'lmasa yoki bo'sh (`null`) bo'lsa, tizim avtomatik tarzda asosiy tildagi (`uz`) qiymatni qaytarishi (fallback) SHART.
- **FR-010**: Til parametri ko'rsatilmagan yoki yaroqsiz bo'lgan barcha holatlarda tizim avtomatik ravishda `uz` tilidagi ma'lumotlarni taqdim etishi SHART.
- **FR-011**: Ma'lumotlarni tilga moslab filtrlash va proyeksiyalash tezkor bo'lishi va server tomondan optimal agregatsiya mexanizmlari orqali amalga oshirilishi SHART.
- **FR-012**: Tizim `migrations/` papkasi ostida ma'lumotlar bazasidagi mavjud `Product`, `Category` va `Banner` yozuvlariga yangi ko'p tilli maydonlarni `null` qiymat bilan tezkor va xavfsiz qo'shuvchi (tashqi API chaqiruvlarisiz) hamda mavjud o'zbekcha matnlarni to'liq saqlovchi idempotent migratsiya faylini o'z ichiga olishi SHART.
- **FR-013**: Mijoz ilovasida mahsulotlarni qidirishda (`q` yoki `search`), tizim tanlangan tildan qat'i nazar barcha til maydonlari (`title`, `title_ru`, `title_en` va tavsiflar) bo'yicha bir vaqtda qidiruvni amalga oshirishi va topilgan natijalarni tanlangan til proyeksiyasida qaytarishi SHART.

### Key Entities *(include if feature involves data)*

- **Mahsulot (Product)**:
  - `title`: Asosiy o'zbekcha mahsulot nomi (majburiy)
  - `title_ru`: Ruscha mahsulot nomi (ixtiyoriy, default: `null`)
  - `title_en`: Inglizcha mahsulot nomi (ixtiyoriy, default: `null`)
  - `text`: Asosiy o'zbekcha mahsulot tavsifi (ixtiyoriy)
  - `text_ru`: Ruscha mahsulot tavsifi (ixtiyoriy, default: `null`)
  - `text_en`: Inglizcha mahsulot tavsifi (ixtiyoriy, default: `null`)
  - `options`: Mahsulot opsiyalari ro'yxati:
    - `name`, `name_ru`, `name_en`: Opsiya nomlari
    - `values`, `values_ru`, `values_en`: Opsiya qiymatlari ro'yxati
- **Kategoriya (Category)**:
  - `name`: Asosiy o'zbekcha kategoriya nomi (majburiy)
  - `name_ru`: Ruscha kategoriya nomi (ixtiyoriy, default: `null`)
  - `name_en`: Inglizcha kategoriya nomi (ixtiyoriy, default: `null`)
  - `filters`: Kategoriya filtrlari ro'yxati:
    - `key`, `key_ru`, `key_en`: Filtr kaliti
    - `values`, `values_ru`, `values_en`: Filtr qiymatlari ro'yxati
- **Banner (Banner)**:
  - `title`: Asosiy o'zbekcha banner sarlavhasi (ixtiyoriy)
  - `title_ru`: Ruscha banner sarlavhasi (ixtiyoriy, default: `null`)
  - `title_en`: Inglizcha banner sarlavhasi (ixtiyoriy, default: `null`)
  - `description`: Asosiy o'zbekcha banner tavsifi (ixtiyoriy)
  - `description_ru`: Ruscha banner tavsifi (ixtiyoriy, default: `null`)
  - `description_en`: Inglizcha banner tavsifi (ixtiyoriy, default: `null`)
- **Hamkor (Partner)**:
  - `name`: Asosiy o'zbekcha hamkor nomi (ixtiyoriy)
  - `name_ru`: Ruscha hamkor nomi (ixtiyoriy, default: `null`)
  - `name_en`: Inglizcha hamkor nomi (ixtiyoriy, default: `null`)
- **Tarjima Modeli (Translation Request/Response)**:
  - Kiruvchi: `{ texts: Record<string, string | string[]> }`
  - Chiquvchi: `{ ru: Record<string, string | string[]>, en: Record<string, string | string[]> }`
- **Migratsiya Yozuvi (Migration Script)**:
  - `migrations/` papkasidagi `migrate-mongo` asosidagi yangilanish skripti (`up` va `down`).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Admin panelda "Tarjima qilish" bosilganda kiritilgan barcha matnlarning (jumladan opsiyalar va filtrlarning) rus va ingliz tillariga avtomatik tarjima qilinishi 3 soniyadan kam vaqt ichida yakunlanadi.
- **SC-002**: Telegram Mini App orqali yuborilgan barcha ko'p tilli ma'lumot so'rovlariga (mahsulotlar, kategoriyalar, bannerlar) umumiy javob berish vaqti 0.5 soniyadan (500ms) oshmaydi.
- **SC-003**: Mavjud Telegram Mini App mijoz ilovasida hech qanday ma'lumotlar modeli yoki kod o'zgartirilmasdan, faqat `lang` so'rov parametrini qo'shish orqali 100% qayta moslashuvchanlik ta'minlanadi.
- **SC-004**: Agar biror tildagi tarjima to'ldirilmagan bo'lsa, xatoliklar yoki bo'sh maydonlar darajasi 0% ni tashkil qiladi (100% zaxira tilga qaytish kafolati).
- **SC-005**: Bazadagi mavjud 100% mahsulotlar, kategoriyalar va bannerlar migratsiyadan muvaffaqiyatli o'tadi, mavjud ma'lumotlarning yo'qotilishi 0% ni tashkil qiladi.
- **SC-006**: Do'kon administratorlari tomonidan yangi kontentlarni 3 ta tilda to'ldirishga ketadigan vaqt qo'lda kiritishga nisbatan kamida 70% ga qisqaradi.

## Assumptions

- Do'konning barcha asosiy ma'lumotlari boshlang'ich nuqta sifatida o'zbek tilida (`uz`) kiritiladi.
- Avtomatik tarjima vositasi sifatida tashqi Google Translate kutubxonasi xizmat qiladi.
- Telegram Mini App foydalanuvchi interfeysida tilni tanlash tugmasi mavjud bo'lib, tanlangan til kodi barcha API so'rovlariga query parametri (`?lang=...`) sifatida qo'shiladi.
- Narxlar, zaxira qoldiqlari, rasmlar va texnik identifikatorlar (`_id`, `tenantId`, `categoryId`, `linkId`) barcha tillar uchun umumiy va o'zgarmas bo'lib qoladi.
- Ma'lumotlar bazasini yangilash uchun loyihadagi mavjud `migrate-mongo` vositasidan foydalaniladi.
