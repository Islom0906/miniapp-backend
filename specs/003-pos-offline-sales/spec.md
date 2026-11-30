# Feature Specification: Oflayn Do'kon Savdosi (POS) va Birlashgan Savdo Tizimi

**Feature Branch**: `003-pos-offline-sales`

**Created**: 2026-10-12

**Status**: Draft

**Input**: User description: "men miniapp ozini dokondagi offline savdoni ham avtomatlashtirmoqchiman huddi billz dasturi kabi, shunda menda ham mini internet dokon ham dokon savdo dasturi boladi men bunda umumiy product bazasidan foydalanaman, lekin men dokon savdosi uchun alohida sozlashlarni yolga qoymoqchiman yani kimgadur faqat dokon savdosi kimdgadur faqat miniapp kimgadur hammasini ochib bermoqchiman, lekin baza bitta boladi,"

## Clarifications

### Session 2026-10-14

- Q: Nasiya (qarzga sotish) to'lov turi tanlanganda tizim mijoz ma'lumotlarini qanday talab qilishi va qarzdorlikni qanday qayd etishi kerak? (FR-005) → A: Nasiya (qarzga sotish) to'lov turi v1 doirasidan to'liq chiqarildi; faqat naqd pul, bank kartasi/terminal, QR to'lov va aralash to'lov (split payment) qo'llab-quvvatlanadi.
- Q: Kassir xodimi POS kassa terminaliga (`/app/pos`) kirish va smenani boshqarish uchun tizimda qanday autentifikatsiyadan o'tishi kerak? (FR-020) → A: Har bir kassir o'zining shaxsiy login (telefon/email) va paroli orqali tizimga mustaqil kiradi (`cashier` roli bilan). Tizimga kirgach faqat ruxsat etilgan kassa terminali va savdo amallari ko'rinadi.
- Q: Do'konda bir vaqtning o'zida bir nechta kassir alohida kassa apparatida parallel smena ochishi mumkinmi, yoki v1 da har bir tenant uchun bir vaqtda faqat bitta faol kassa smenasiga ruxsat beriladimi? (FR-003) → A: Bir vaqtda bir nechta alohida kassa nuqtasi (register/terminal, masalan: Kassa 1, Kassa 2) va parallel smenalar ochish mumkin. Har bir smena o'zining kassa apparati (terminali), kassiri va kassa g'aladoni (naqd tushumi) bo'yicha mustaqil yuritiladi.
- Q: Kassir savdo jarayonida mahsulotga yoki umumiy savatchaga qo'lda chegirma (summa yoki foiz ko'rinishida) qo'llash imkoniyatiga ega bo'lishi kerakmi? (FR-016) → A: Ha, kassir savat darajasida yoki alohida mahsulot darajasida foiz yoki qat'iy summa ko'rinishida qo'lda chegirma bera oladi. Chegirma summasi chekda va smena hisobotida alohida qayd etiladi.
- Q: Mahsulot variantlari (o'lcham, rang va h.k.) mavjud bo'lganda, shtrix-kod va ombor qoldig'i har bir variant uchun alohida biriktiriladimi yoki faqat asosiy mahsulot darajasida saqlanadimi? (FR-019) → A: Har bir mahsulot varianti o'zining mustaqil shtrix-kodi (barcode), artikuli (SKU) va sonli ombor qoldig'iga (stock quantity) ega bo'ladi. Kassa terminalida skanerlanganda to'g'ridan-to'g'ri mos variant aniqlanadi va savatga qo'shiladi.

### Session 2026-10-15

- Q: Smena yopilishida kassa naqd pul tafovuti (discrepancy) aniqlanganda tizim qanday xabar berishi kerak? (A1) → A: Smena yopilganda kamomad yoki ortiqcha pul aniqlansa, u Z-hisobotda va `/app/pos/shifts` sahifasida maxsus rangli belgi bilan ko'rsatiladi hamda Tenant Admin boshqaruv panelida ogohlantirish sifatida aks etadi; agar do'konga Telegram guruhi/ID si ulangan bo'lsa (`telegramGroupId` yoki `ownerChatId`), Z-hisobot xulosasi Telegram orqali ham yuboriladi, ulanmagan bo'lsa xatoliksiz faqat admin panelda ko'rsatiladi.
- Q: Aralash to'lovli (split payment) chekdan tovar qaytarilganda pul qaysi to'lov usulida qaytarilishi kerak? (A2) → A: Kassir qaytarish oynasida qaytarish to'lov usulini (`Naqd pul`, `Bank kartasi` yoki `QR`) erkin tanlaydi, biroq qat'iy xavfsizlik chegarasi sifatida qaytarilayotgan summa asl chekda aynan shu to'lov usuli bo'yicha to'langan (va avvalgi qaytarishlardan qolgan) summadan oshib ketmasligi tekshiriladi. Bu kassa g'aladonidan ortiqcha naqd pul chiqib ketishining oldini oladi.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Savdo Kanallari Modullarini Boshqarish va Yoqish (Priority: P1)

Do'kon egasi yoki tizim administratori har bir tenant (do'kon) uchun qaysi savdo kanallari ochiq ekanligini sozlashi mumkin: faqat oflayn POS kassa, faqat onlayn Telegram Mini App do'koni yoki ikkalasi ham birgalikda (Gibrid / Omnichannel). Barcha kanallar yagona mahsulotlar va ombor bazasiga tayanadi.

**Why this priority**: Bu tizimning biznes-arxitekturasining tamal toshi hisoblanadi. Har xil turdagi mijozlarga (faqat jismoniy do'koni borlar, faqat onlayn savdo qiluvchilar yoki ikkala savdoni yurituvchilar) moslashuvchan tariflar va kirish huquqlarini taqdim etish imkonini beradi.

**Independent Test**: Tizim administratori tenant sozlamalarida savdo kanalini "Faqat POS", "Faqat Mini App" yoki "Gibrid" rejimiga o'zgartirishi, tegishli tenant foydalanuvchisi faqat o'ziga ruxsat berilgan interfeys va amallardan foydalana olishi orqali to'liq mustaqil tekshirilishi mumkin.

**Acceptance Scenarios**:

1. **Given** tizimda yangi tenant ro'yxatdan o'tkazilganda, **When** unga "Faqat POS" savdo kanali yoqilsa, **Then** tenant faqat oflayn savdo va kassa funksiyalaridan foydalana oladi, uning Telegram Mini App vitrinasi mijozlarga ochilmaydi yoki xizmat faol emasligi bildiriladi.
2. **Given** tenantga "Gibrid (POS + Mini App)" rejimi yoqilganda, **When** administrator mahsulot qo'shsa yoki qoldiqni yangilasa, **Then** mazkur mahsulot ham kassa ekranida, ham Telegram Mini App vitrinasida bir xil umumiy ombor qoldig'i bilan aks etadi.
3. **Given** tenantga "Faqat Mini App" rejimi yoqilgan bo'lsa, **When** POS kassa moduli ochilmoqchi bo'lsa, **Then** tizim ushbu modul tenant ta'rifida faol emasligi haqida xabar beradi va kirishni cheklaydi.

---

### User Story 2 - POS Kassa Ish Smencilari va Tezkor Savdo Jarayoni (Priority: P1)

Kassir (sotuvchi) kassa smenasini ochadi, xaridor tanlagan mahsulotlarni shtrix-kod skaneri yoki qidiruv orqali tezkor savdo savatchasiga qo'shadi, to'lov turini (naqd, bank kartasi/terminal, to'lov ilovasi QR yoki aralash to'lov) tanlaydi va chek chiqarib savdoni yakunlaydi.

**Why this priority**: Jismoniy do'kondagi savdoning uzluksiz va tezkor ishlashi (Billz kabi) kassirning vaqtini tejaydi, navbatlarning oldini oladi va tushumni aniq nazorat qilishni ta'minlaydi.

**Independent Test**: Kassir smena ochib, 3 ta mahsulotni savatga qo'shib, naqd va karta orqali to'lovni qabul qilib, savdoni yakunlashi va smena yopilishida tushum hisobotini tekshirishi orqali to'liq sinovdan o'tkaziladi.

**Acceptance Scenarios**:

1. **Given** kassir o'z akkaunti bilan tizimga kirgan va kassa smenasini boshlang'ich naqd pul qoldig'i bilan ochgan, **When** shtrix-kod skaneri orqali mahsulot skaner qilinganda, **Then** mahsulot 1 soniyadan kam vaqt ichida savatchaga qo'shiladi va jami summa avtomatik hisoblanadi.
2. **Given** savatchada bir nechta tovar bo'lganda, **When** mijoz qisman naqd pul (masalan, 50,000 so'm) va qolganini bank kartasi (masalan, 100,000 so'm) orqali to'lashni xohlasa, **Then** tizim aralash to'lovni qabul qiladi, to'lovni tasdiqlaydi va savdo chekini shakllantiradi.
3. **Given** kassa orqali savdo yakunlanganda, **When** kvitansiya chop etish buyrug'i berilsa, **Then** 58mm yoki 80mm formatdagi chek rekvizitlari (do'kon nomi, mahsulotlar ro'yxati, to'lov turi, vaqt, kassir) bilan chiqariladi.

---

### User Story 3 - Umumiy Baza va Real-Vaqt Ombor Qoldig'i Sinxronizatsiyasi (Priority: P2)

Do'konda oflayn POS orqali mahsulot sotilganda yoki Telegram Mini App orqali mijoz onlayn buyurtma berganda, umumiy bazadagi mahsulot qoldig'i avtomatik va real-vaqt rejimida kamayadi, bu esa qayta sotish (overselling) xatolarining oldini oladi.

**Why this priority**: Yagona mahsulot bazasining asosiy qiymati shundaki, jismoniy do'konda qolmagan tovar onlayn botda sotilib ketmasligi yoki aksincha, onlayn buyurtma qilingan tovar do'kondagi kassir tomonidan adashib boshqa xaridorga berib yuborilmasligi lozim.

**Independent Test**: Omborda 5 dona bo'lgan mahsulotdan 2 donasi POS kassada sotilganda, Telegram Mini App vitrinasida qoldiq darhol 3 dona bo'lib qolganligini tekshirish orqali mustaqil sinovdan o'tkaziladi.

**Acceptance Scenarios**:

1. **Given** mahsulot qoldig'i 10 dona bo'lgan holatda, **When** kassir oflayn savdoda 3 dona mahsulotni sotsa, **Then** tizim umumiy qoldiqni 7 donaga tushiradi va Mini App mijozlariga mahsulot soni 7 dona deb ko'rsatiladi.
2. **Given** mahsulot qoldig'i 1 dona qolganda, **When** onlayn Mini App foydalanuvchisi ushbu tovar uchun buyurtmani rasmiylashtirsa, **Then** POS kassa ekranida ushbu mahsulot qoldig'i 0 deb ko'rinadi va agar kassir uni savatga qo'shmoqchi bo'lsa, yetarli qoldiq yo'qligi haqida ogohlantiriladi.
3. **Given** xaridor avval POS orqali sotib olgan tovarini qaytarsa (qaytarish amaliyoti bajarilsa), **When** qaytarish cheki tasdiqlansa, **Then** qaytarilgan tovarlar soni umumiy ombor qoldig'iga qayta qo'shiladi va kassa tushumidan qaytarilgan summa chegiriladi.

---

### User Story 4 - Oflayn Do'kon Sozlamalari va Kassa Boshqaruvi (Priority: P2)

Do'kon administratori oflayn savdo uchun alohida parametrlarni sozlashi mumkin: chek shablonlari (do'kon logotipi, tabrik matni, QR kod), qo'llab-quvvatlanadigan to'lov usullari (naqd, terminal, QR), chegirmalar qoidalari, kassirlar ro'yxati va ularning vakolatlari.

**Why this priority**: Har bir jismoniy savdo nuqtasi o'ziga xos to'lov usullari va chek dizayniga ega bo'ladi. Ushbu sozlamalar onlayn vitrinaga xalaqit bermagan holda faqat kassa ishini moslashtiradi.

**Independent Test**: Administrator do'kon chekiga maxsus sarlavha va yangi to'lov usulini kiritganda, kassir ekranida va chop etilgan chekda aynan ushbu parametrlar aks etishi orqali tekshiriladi.

**Acceptance Scenarios**:

1. **Given** administrator do'kon sozlamalarida "QR to'lov" imkoniyatini o'chirib qo'ygan bo'lsa, **When** kassir to'lov ekranini ochsa, **Then** QR to'lov tugmasi ko'rinmaydi va faqat naqd va bank kartasi usullari taqdim etiladi.
2. **Given** administrator chek pastki qismiga "Xaridingiz uchun rahmat! Qaytarish 14 kun ichida" matnini kiritgan, **When** kassir chek chiqarsa, **Then** chek qog'ozida aynan shu matn aks etadi.
3. **Given** administrator yangi kassir xodimini yaratib unga faqat sotish ruxsatini bersa, **When** kassir kassa hisobotlarini o'chirishga yoki narxlarni o'zgartirishga urinsa, **Then** tizim ruxsat berilmaganligi haqida xabar chiqaradi.

---

### User Story 5 - miniapp-admin: Savdo Kanallari va POS Sozlamalari Boshqaruvi (Priority: P1)

Super Admin `miniapp-admin` paneli orqali har bir tenant uchun savdo kanalini (`Faqat POS`, `Faqat Mini App`, `Gibrid`) sozlaydi. Do'kon administratori (Tenant Admin) esa o'z do'koni uchun POS parametrlarini (chek shabloni, 58mm/80mm kengligi, to'lov turlari, kassir xodimlarini shaxsiy login/parol va ruxsatlari bilan) boshqaradi. Faol savdo kanaliga qarab `miniapp-admin` interfeysidagi menyular avtomatik moslashadi.

**Why this priority**: Do'kon egasi va super administrator uchun tizimni interfeys orqali qulay va tez boshqarish imkoniyatini beradi.

**Independent Test**: Super Admin do'konni "Faqat POS" qilib o'zgartirganda, Tenant Admin panelida bot sozlamalari yashirilib, POS va mahsulotlar paneli ko'rinishi hamda POS sozlamalari to'g'ri saqlanishi orqali tekshiriladi.

**Acceptance Scenarios**:

1. **Given** Super Admin `miniapp-admin` ning `/super-admin/tenants/:id` sahifasida bo'lsa, **When** do'kon savdo kanalini "Faqat POS" deb tanlab saqlasa, **Then** tizim ushbu o'zgarishni saqlaydi va tenant admin tizimga kirganda sidebar menyusida faqat POS ga oid bo'limlar ko'rinadi.
2. **Given** Tenant Admin `miniapp-admin` ning Sozlamalar bo'limida bo'lsa, **When** POS sozlamalari yorlig'ida chek kengligi (58mm yoki 80mm), sarlavha, pastki yozuv va to'lov turlarini belgilasa, **Then** ushbu parametrlar backendda saqlanadi va kassa chekida to'g'ri aks etadi.
3. **Given** Tenant Admin kassa xodimlarini boshqarish bo'limida yangi kassir yaratib, unga login (telefon/email) va parol biriktirsa, **When** saqlash bosilsa, **Then** kassir ma'lumotlari tizimda `cashier` roli bilan saqlanadi va kassir o'z akkaunti orqali tizimga mustaqil kira oladi.

---

### User Story 6 - miniapp-admin: POS Kassa Terminali va Smencilarni Yuritish (Priority: P1)

Do'kon kassiri yoki administratori `miniapp-admin` ichidagi maxsus `/app/pos` (Kassa terminali) sahifasida ishlaydi. Smena boshida boshlang'ich naqd pulni kiritib smena ochadi, shtrix-kod skaneri orqali mahsulotlarni savatga tezkor qo'shadi, to'lovni (naqd, karta, QR, aralash) qabul qiladi, chekni brauzer orqali termal printerda chop etadi hamda kun oxirida kassa smenasini yopib, X/Z-hisobotlarni ko'radi.

**Why this priority**: Kassir uchun tezkor, qulay va xatosiz savdo interfeysi mijozlarga xizmat ko'rsatish tezligini oshiradi.

**Independent Test**: Kassir `/app/pos` ga kirib smena ochishi, skaner yordamida tovarlarni savatga urishi, aralash to'lovni tasdiqlab chekni chop etishi va smenani yopib kassa hisobotini tekshirishi orqali to'liq sinovdan o'tkaziladi.

**Acceptance Scenarios**:

1. **Given** kassir `/app/pos` sahifasiga kirganida, **When** smena ochilmagan bo'lsa, **Then** tizim boshlang'ich kassa qoldig'ini kiritish modalini chiqaradi va smena ochilgach to'g'ridan-to'g'ri kassa savdo stolini faollashtiradi.
2. **Given** savdo stoli ochiq turgan holatda, **When** shtrix-kod skaneri orqali tovar skaner qilinsa yoki qidiruvdan tanlansa, **Then** tovar 1 soniyadan kam vaqt ichida savatga qo'shiladi va qayta skan qilinganda soni 1 taga oshadi.
3. **Given** to'lov oynasida mijoz summa to'laganda, **When** to'lov tasdiqlansa, **Then** umumiy ombor qoldig'i kamayadi va tizim 58mm/80mm formatdagi chekni chop etish dialogini (window.print) avtomatik chiqaradi.
4. **Given** smena yakunlanayotganda, **When** kassir "Smenani yopish" tugmasini bosib kassadagi amaldagi naqd pulni kiritsa, **Then** tizim Z-hisobot hisoblab kamomad/ortiqcha summani ko'rsatadi va smenani yopadi.

---

### User Story 7 - miniapp-admin: Buyurtmalar Arxivi, Shtrix-kodlar va Qaytarishlar (Priority: P2)

`miniapp-admin` Buyurtmalar sahifasida (`/app/orders`) onlayn va oflayn savdolarni alohida filtrlab ko'rish, POS cheklari bo'yicha tovarlarni qaytarish (refund) va Mahsulotlar sahifasida (`/app/products`) har bir tovar uchun shtrix-kod va ombor qoldig'ini qulay boshqarish imkoniyati beriladi.

**Why this priority**: Barcha savdo operatsiyalari va ombor harakatlarini bitta markaziy adminkada to'liq nazorat qilish imkonini yaratadi.

**Independent Test**: Buyurtmalar ro'yxatida "Oflayn POS" filtri tanlanganda faqat kassa cheklari chiqishi, bitta chekdan tovarni qaytarish qilinganda ombor qoldig'i qayta tiklanishi hamda mahsulot kartasida shtrix-kod yangilanganda kassa uni darhol taniy olishi orqali tekshiriladi.

**Acceptance Scenarios**:

1. **Given** `miniapp-admin` ning `/app/orders` sahifasi ochilganda, **When** foydalanuvchi "Oflayn POS Savdolari" filtrini tanlasa, **Then** faqat kassa cheklari, kassir nomi va to'lov usullari ro'yxati ko'rsatiladi.
2. **Given** ma'lum bir oflayn savdo cheki ko'rilganda, **When** xaridor tovarni qaytarishi sababli "Qaytarish" (Refund) amali bajarilsa, **Then** qaytarilgan tovar ombor qoldig'iga qaytariladi va chek statusi yangilanadi.
3. **Given** mahsulotlar ro'yxatida yoki yaratish formasida, **When** administrator yangi mahsulotga shtrix-kod va ombor qoldig'ini kiritib saqlasa, **Then** kassa terminalida mazkur shtrix-kod bilan qidiruv darhol natija beradi.

---

### Edge Cases

- **Tarmoq uzilishi va kassa uzluksizligi**: Savdo vaqtida do'konda internet tezligi pasaysa yoki uzilsa, tizim kassirga darhol tarmoq yo'qligi haqida aniq ogohlantirish beradi va umumiy qoldiq nomuvofiqligining oldini olish uchun aloqa tiklanguncha savdoni yakunlashni to'xtatib turadi.
- **Bir vaqtda xarid (Race condition)**: Oxirgi 1 dona tovar uchun bir vaqtning o'zida ham kassada sotuvchi chek urayotgan, ham Mini App orqali onlayn xaridor to'lov qilayotgan vaziyatda tizim qoldiqni to'g'ri bloklashi va manfiy qoldiq (negative stock) yuzaga kelishini bloklashi kerak.
- **Smena yopilishidagi farqlar (Discrepancy)**: Kassir smenani yopayotganda kassa g'aladonidagi amaldagi naqd pul tizim hisoblagan kassa qoldig'iga to'g'ri kelmasa (kamomad yoki ortiqcha summa), tizim smena yopilish hisobotida (Z-hisobot) va smenalar jadvalida ushbu tafovutni maxsus belgi bilan qayd etadi hamda administrator boshqaruv panelida ogohlantirish ko'rsatadi (Telegram ulangan bo'lsa, xulosa Telegram orqali ham yuboriladi).
- **Qisman qaytarish va aralash to'lovli cheklar**: Aralash to'lov (masalan, naqd + karta) qilingan chekdan ayrim tovarlar qaytarilganda, kassir mijozga qaysi to'lov usulida qaytarilayotganini tanlaydi, biroq qaytarilayotgan summa asl chekda aynan shu to'lov usuli bilan to'langan summadan oshib ketmasligi qat'iy tekshiriladi (kassa g'aladoni balansi manfiyga tushishining oldini olish uchun).
- **Shtrix-kodi yo'q mahsulotlar**: O'lchovli (vaznli) yoki maxsus shtrix-kodga ega bo'lmagan tovarlar uchun kassir tezkor tugmalar (tezkor tovarlar paneli) yoki nomi/artikuli bo'yicha tez qidiruv orqali savatga mahsulot qo'sha olishi kerak.
- **Printer ulanmagan yoki nosoz bo'lganda**: Agar termal printer ulanmagan yoki qog'ozi tugagan bo'lsa, tizim savdoni bekor qilmaydi; chekni keyinchalik cheklar arxividan qayta chop etish (Re-print) imkoniyatini taqdim etadi.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Tizim har bir tenant uchun faol savdo kanallarini boshqarish imkonini berishi SHART: `Faqat POS`, `Faqat Mini App` yoki `Gibrid (Ikkalasi ham)`.
- **FR-002**: Tizim barcha savdo kanallari uchun yagona umumiy mahsulotlar katalogi, toifalar va ombor qoldig'i hisobini yuritishi SHART.
- **FR-003**: Tizim har bir tenant do'koni doirasida bir vaqtda bir nechta alohida kassa nuqtalari (terminal/kassa apparati) va parallel smenalarni ochish, yuritish hamda har bir kassa apparati kesimida mustaqil X-hisobot va Z-hisobot shakllantirishni qo'llab-quvvatlashi SHART.
- **FR-004**: Kassir interfeysi shtrix-kod skaneri, mahsulot artikuli yoki nomi orqali qidiruvni 1 soniyadan kam vaqtda amalga oshirishi SHART.
- **FR-005**: Tizim quyidagi to'lov turlarini qabul qila olishi SHART: Naqd pul, Bank kartasi/Terminal, QR to'lov (Click/Payme va h.k.), Aralash to'lov (Split payment). Nasiya (qarzga sotish) v1 ko'lamidan chiqarilgan.
- **FR-006**: Tizim savdo yakunlanganda 58mm va 80mm termal printerlar uchun standart chek kvitansiyasini shakllantirishi va chop etishga uzatishi SHART.
- **FR-007**: POS orqali amalga oshirilgan har qanday muvaffaqiyatli savdo darhol umumiy ombor qoldig'ini kamaytirishi SHART.
- **FR-008**: Mini App orqali tasdiqlangan onlayn buyurtmalar darhol umumiy ombor qoldig'idan zaxiraga olinishi yoki kamaytirilishi SHART.
- **FR-009**: Tizim chek raqami yoki shtrix-kodi bo'yicha tovarlarni to'liq yoki qisman qaytarish (refund) amaliyotini qo'llab-quvvatlashi SHART.
- **FR-010**: Administrator oflayn do'kon uchun chek rekvizitlari, ruxsat etilgan to'lov turlari, kassa apparatlari va kassirlar huquqlarini alohida sozlashi SHART.
- **FR-011**: Tizim har bir tenant uchun yagona umumiy do'kon/ombor modelida ishlashi SHART; bir do'konga tegishli barcha parallel kassa apparatlari va Telegram Mini App aynan shu yagona ombor qoldig'i bilan real-vaqtda ishlaydi (ko'p filialli/alohida omborli taqsimot v1 ko'lamiga kirmaydi).
- **FR-012**: Kassa moduli doimiy internet ulanishi (online-only) rejimida ishlashi SHART; umumiy qoldiq nomuvofiqligi va ortiqcha tovar sotib qo'yish (overselling) holatlarining oldini olish maqsadida savdolar faol internet aloqasi mavjud bo'lganda amalga oshiriladi.
- **FR-013**: Kassa tizimi ichki xarid chekini (58mm/80mm termal printer orqali tovarlar ro'yxati, to'lov turlari va do'kon rekvizitlari bilan kvitansiya) chop etishi SHART; Soliq virtual kassa (OFD) integratsiyasi v1 talablariga kirmaydi.
- **FR-014**: `miniapp-admin` SuperAdmin paneli (`TenantDetail` va `TenantsList`) har bir tenant uchun savdo kanali rejimini (`pos_only`, `online_only`, `hybrid`) sozlash, tahrirlash va ko'rsatish imkoniyatini taqdim etishi SHART.
- **FR-015**: `miniapp-admin` TenantAdmin interfeysi tenantning faol savdo kanaliga qarab dinamik menyuni moslashtirishi SHART (`pos_only` rejimida faqat POS, ombor/mahsulotlar va umumiy sozlamalar ko'rsatilib, botga xos sozlamalar yashiriladi; `hybrid` rejimida barcha modullar faol bo'ladi).
- **FR-016**: `miniapp-admin` kassa xodimlari uchun moslashtirilgan tezkor POS Terminal interfeysini (`/app/pos`) taqdim etishi SHART (shtrix-kod skanerdan avtomatik qidiruv, savatcha yuritish, alohida tovar yoki savat darajasida qo'lda chegirma (foiz yoki summa) kiritish, tezkor mahsulotlar paneli, aralash to'lov modali, qaytim hisoblash va chek chop etish).
- **FR-017**: `miniapp-admin` da kassa smenalarini boshqarish interfeysi mavjud bo'lishi SHART (boshlang'ich naqd pul bilan smena ochish, joriy tushum bo'yicha oraliq X-hisobotni ko'rish, smenani yopish, Z-hisobot va kassadagi tafovutlarni taqqoslash).
- **FR-018**: `miniapp-admin` Buyurtmalar sahifasida (`/app/orders`) savdo kanallari bo'yicha filter (`Barchasi`, `Mini App Onlayn`, `POS Kassa Oflayn`), chek rekvizitlari ko'rinishi va chek bo'yicha tovarlarni qaytarish (refund) tugmasi bo'lishi SHART.
- **FR-019**: `miniapp-admin` Mahsulotlar bo'limida (`/app/products` va `ProductForm`) har bir mahsulot va uning variantlari (o'lcham, rang) uchun alohida shtrix-kod (barcode), artikul (SKU) kiritish, tahrirlash va aniq sonli ombor qoldig'ini (stock count) tezkor boshqarish imkoniyati to'liq ta'minlanishi SHART.
- **FR-020**: `miniapp-admin` Sozlamalar sahifasida POS sozlamalari (chek sarlavhasi/pastki yozuvi, 58mm/80mm o'lchami, to'lov turlari yoqish/o'chirish) va kassirlar (shaxsiy login/parol, ism-sharif, sotish/qaytarish ruxsatlari) ro'yxatini boshqarish interfeysi bo'lishi SHART.

### Key Entities *(include if feature involves data)*

- **Tenant Sales Channels (Savdo kanallari sozlamasi)**: Tenantning faoliyat rejimi (faqat oflayn kassa, faqat Telegram Mini App, yoki ikkalasi ham faol), kanalga xos qo'shimcha parametrlar.
- **POS Register / Terminal (Kassa Nuqtasi)**: Kassa apparati identifikatori (registerId), kassa nomi (masalan: "Kassa 1", "Asosiy Kassa"), tegishli tenant, joriy faol smena holati va sozlamalari.
- **POS Shift (Kassa Smenasi)**: Smena identifikatori, tegishli kassa nuqtasi (registerId), ochilgan vaqti, yopilgan vaqti, mas'ul kassir, boshlang'ich naqd pul qoldig'i, jami naqd tushum, jami karta tushumi, jami QR tushum, jami berilgan chegirmalar summasi, qaytarishlar summasi, kassa farqi (kamomad/ortiqcha).
- **POS Sale / Receipt (Kassa Savdosi va Chek)**: Chek raqami, sana va vaqt, tegishli kassa nuqtasi (registerId), kassir, mijoz (agar tanlangan bo'lsa), sotilgan mahsulotlar ro'yxati (soni, narxi, tovar chegirmasi), umumiy savat chegirmasi, to'lov usullari taqsimoti, yakuniy summa, holati (yakunlangan, qaytarilgan, qisman qaytarilgan).
- **Product & Stock (Mahsulot, Variantlar va Ombor Qoldig'i)**: Mahsulot nomi, toifasi, rasmlari, tavsifi; oddiy mahsulot yoki har bir variant kesimida: shtrix-kodi (barcode), artikuli (SKU), tannarxi, chakana sotish narxi, sonli ombor qoldig'i (stock quantity), kanallar bo'yicha ko'rinish holati.
- **Cashier / Operator (Kassir foydalanuvchisi)**: Ism-sharifi, tizimga kirish logini (telefon/email) va paroli, `cashier` roli, biriktirilgan tenant, kassa smenasini ochish/yopish, sotish va qaytarish ruxsatnomalari.
- **Refund Record (Qaytarish Hujjati)**: Asl savdo cheki havolasi, qaytarilgan mahsulotlar, qaytarilgan summa va to'lov turi, sababi, tasdiqlagan xodim.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Kassir shtrix-kod skanerlagan paytdan boshlab tovar savatchada 1 soniyadan kam vaqt ichida aks etadi.
- **SC-002**: Bitta xaridorga tezkor to'lovni rasmiylashtirish va chek chiqarish amali 15 soniyadan oshmagan vaqtda bajariladi.
- **SC-003**: Oflayn kassada savdo yakunlangan zahoti umumiy bazadagi ombor qoldig'i yangilanishi 2 soniya ichida Mini App vitrinasida aks etadi.
- **SC-004**: Tizim bir vaqtning o'zida do'kon bo'yicha 100 tagacha faol savdo amaliyotlarini ma'lumotlar ziddiyatisiz (concurrency conflicts bo'lmasdan) qayta ishlay oladi.
- **SC-005**: Kassa smenasini yopish va Z-hisobotni avtomatik shakllantirish jarayoni 3 soniyadan kam vaqt oladi.
- **SC-006**: 99% holatlarda oflayn va onlayn sotuvlar o'rtasida qoldiq nomuvofiqligi yoki qayta sotib qo'yish (overselling) holatlari yuzaga kelmaydi.
- **SC-007**: `miniapp-admin` POS terminali interfeysida mahsulot qidirish va savatga qo'shish reaktivligi kechikishlarsiz (60 fps animatsiya, < 100ms UI javob berish vaqti) ishlaydi.
- **SC-008**: `miniapp-admin` chek chiqarish oynasi (Print dialog) to'lov tasdiqlanganidan so'ng 500ms ichida termal printerga tayyor ko'rinishda ochiladi.

## Assumptions

- Har bir savdo nuqtasi standart shtrix-kod skaneri (USB yoki Bluetooth) va chek printeri (ESC/POS termal printer) bilan ta'minlangan.
- Do'kon kassirlari asosiy kompyuter, planshet yoki POS terminal ekrani orqali tizimdan foydalanadilar.
- Mahsulotlar yagona mahsulot katalogida saqlanadi va ularga tegishli shtrix-kodlar kiritilgan bo'ladi.
- Kassa apparati vaqtinchalik internet uzilishlariga qaramay, kassa smenasining yaxlitligini saqlab qoladi.
- Tenant administratorlari o'z xodimlariga kassir rollarini mustaqil ravishda biriktira oladilar.
- `miniapp-admin` brauzer ilovasi orqali standart veb-chop etish (`window.print`) yoki termal printer dialogi vositasida cheklar chop etiladi.
