# Feature Specification: Telegram Guruh Bildirishnomalari (Telegram Group Order Notifications)

**Feature Branch**: `001-telegram-group-notifications`

**Created**: 2026-09-09

**Status**: Draft

**Input**: User description: "menda hozirda order yaratilsa va status edit bo'lsa xullas ozgarsa telegram botni oziga boradi lekin bunday bo'lishi kerakmas, client order bersa faqat uni order boyicha xabarli botga ham borsa togri lekin, dokon egasiga botga borishi kerakmas, botni telegram guruhga ulab shu orqali guruhga yuboradigan qilish kerak buning avto qilish kerak yani guruhni kodini olish auto qilish kerak dokon egani botni shunchaki guruhga qoshib admin qilsa kifoya bolishi kerak"

## Clarifications

### Session 2026-09-10

- Q: Telegram guruhda buyurtma holati (status) o'zgarganda xabar qanday shaklda yangilanishi kerak? → A: Har safar status o'zgarganda guruhga buyurtmaning to'liq ma'lumotlari bilan yangi alohida xabar yuboriladi (eski xabar tahrirlanmaydi, barcha detallar to'liq aks ettiriladi).
- Q: Agar bot guruhdan chiqarib yuborilsa (kicked/left) yoki undan adminlik huquqi olib tashlansa, do'kon sozlamalaridagi guruh birikmasi qanday holatga keltirilishi kerak? → A: Bot guruhdan chiqarilsa yoki admin huquqi olinsa, tizim webhook (`my_chat_member`) orqali buni aniqlab, do'kondagi guruh birikmasini (`telegramGroupId` va `telegramGroupTitle`) avtomatik tozalaydi (`null` qiladi).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Telegram Botni Guruhga Qo'shish va Avtomatik Bog'lash (Priority: P1)

Do'kon egasi yoki xodimlari Telegram guruh ochib, unga do'konning Telegram botini a'zo sifatida qo'shadilar va unga admin huquqini beradilar. Bot guruhga qo'shilganini va admin qilinganini avtomatik aniqlaydi, guruh ID (Chat ID) va guruh nomini olib do'kon (tenant) sozlamalariga saqlaydi hamda guruhga muvaffaqiyatli ulanganligi haqida xabar yuboradi. Do'kon egasidan hech qanday guruh ID raqamini qo'lda ko'chirib o'tish talab etilmaydi.

**Why this priority**: Buyurtma xabarlarini guruhga yo'naltirishning asosiy poydevori aynan guruhni avtomatik aniqlash va do'konga bog'lashdir.

**Independent Test**: Botni ixtiyoriy Telegram guruhga qo'shib admin huquqi berilganda, bot guruhga "Ushbu guruh do'konga muvaffaqiyatli bog'landi" xabarini yuboradi va tizimda ushbu guruh ID saqlanadi.

**Acceptance Scenarios**:

1. **Given** Do'kon egasi o'z botiga ega va yangi Telegram guruh yaratgan, **When** bot guruhga qo'shilib unga admin huquqi berilganda, **Then** tizim guruhning identifikatorini (chatId) avtomatik ushlaydi, do'konga biriktiradi va guruhga muvaffaqiyatli ulanish xabarini chiqaradi.
2. **Given** Bot guruhga qo'shilgan lekin admin qilinmagan, **When** bot guruh a'zoligini aniqlasa, **Then** tizim botga to'liq ishlashi uchun admin huquqi kerakligini eslatuvchi xabar yuborishi yoki admin qilingan zahoti ulanishni tasdiqlashi lozim.
3. **Given** Do'kon egasi botni boshqa yangi guruhga o'tkazmoqchi bo'lib yangi guruhga qo'shsa, **When** yangi guruhda admin qilinsa, **Then** tizim do'konga yangi guruhni yangilab biriktiradi.

---

### User Story 2 - Yangi Buyurtma Yaratilganda Guruhga Bildirishnoma Yuborish (Priority: P1)

Mijoz do'kondan (Telegram Mini App orqali) yangi buyurtma berganda, buyurtma haqidagi barcha muhim ma'lumotlar (buyurtma raqami, mijoz ismi, telefon raqami, buyurtma qilingan mahsulotlar ro'yxati, umumiy summa, manzil va to'lov turi) to'g'ridan-to'g'ri ulangan Telegram guruhga yuboriladi. Do'kon egasining shaxsiy Telegram lichkasiga buyurtma bo'yicha ortiqcha xabar yuborilmaydi.

**Why this priority**: Buyurtmalarni qabul qilish va boshqarish guruh a'zolari (menejerlar, kuryerlar, do'kon egalari) uchun yagona joyda ko'rinishi xizmat ko'rsatish tezligini oshiradi.

**Independent Test**: Mini app orqali sinov buyurtmasi amalga oshirilganda, xabar shaxsiy botga emas, to'g'ridan-to'g'ri belgilangan Telegram guruhga tushadi.

**Acceptance Scenarios**:

1. **Given** Do'konga Telegram guruhi ulangan, **When** mijoz yangi buyurtma yaratganda, **Then** Telegram guruhiga barcha buyurtma detallari bilan chiroyli formatlangan xabar boradi.
2. **Given** Do'konga Telegram guruhi ulanmagan bo'lsa, **When** yangi buyurtma yaratilsa, **Then** buyurtma tizimda saqlanadi va xatolik ro'y bermasdan loglarda ogohlantirish qayd etiladi.

---

### User Story 3 - Buyurtma Holati O'zgarganda Guruhga Yangilanish Yuborish (Priority: P2)

Admin yoki menejer buyurtma holatini o'zgartirganda (masalan, "Yangi" -> "Jarayonda" -> "Yetkazilmoqda" -> "Yetkazildi" yoki "Bekor qilindi"), ushbu yangilanish bo'yicha buyurtmaning to'liq ma'lumotlari (yangi status, mijoz, mahsulotlar, jami summa) aks etgan alohida yangi xabar Telegram guruhga yuboriladi. Do'kon egasining shaxsiy lichkasiga xabar yuborilmaydi.

**Why this priority**: Jamoa a'zolari ko'p buyurtmalar oqimida har bir status o'zgarishini to'liq ma'lumotlari bilan yangi bildirishnoma sifatida aniq ko'rib boradilar.

**Independent Test**: Admin panelidan buyurtma holati o'zgartirilganda, guruhda to'liq tafsilotlar bilan yangi xabar paydo bo'ladi.

**Acceptance Scenarios**:

1. **Given** Buyurtma mavjud va guruh ulangan, **When** admin buyurtma holatini "Yetkazilmoqda" holatiga o'tkazsa, **Then** Telegram guruhiga yangi status va to'liq buyurtma detallari bilan yangi xabar keladi.

---

### User Story 4 - Buyurtmachi Mijozga Shaxsiy Bildirishnoma Borishi (Priority: P2)

Buyurtma bergan mijoz (agar u bot orqali ro'yxatdan o'tgan bo'lsa yoki botga ega bo'lsa), o'zining buyurtmasi qabul qilingani va statuslari o'zgargani haqidagi xabarni o'zining shaxsiy Telegram bot suhbatida olishi davom etadi.

**Why this priority**: Mijoz o'z buyurtmasi taqdirini bilishi va ishonch hosil qilishi zarur.

**Independent Test**: Telegram hisobiga ulangan mijoz buyurtma berganda va statusi o'zgarganda, mijozning shaxsiy bot chatiga uning buyurtma xabari boradi.

**Acceptance Scenarios**:

1. **Given** Mijoz botda ro'yxatdan o'tgan, **When** u buyurtma beradi, **Then** mijozning o'ziga buyurtmasi qabul qilingani haqida xabar boradi.

---

### Edge Cases

- **Bot guruhdan chiqarib yuborilsa yoki adminlik bekor qilinsa**: Tizim `my_chat_member` yangilanishi orqali buni aniqlab, do'kondan guruh birikmasini (`telegramGroupId: null`, `telegramGroupTitle: null`) tozalaydi; buyurtmalar jarayoni to'xtab qolmaydi.
- **Oddiy guruh Supergroup'ga aylanganda**: Telegram guruh hajmi kattalashganda guruh ID'si o'zgarishi mumkin (`migrate_to_chat_id`). Tizim bunday yangilanishni ushlab, yangi chat ID'ni o'zlashtirib olishi kerak.
- **Bot bir vaqtning o'zida bir nechta guruhga qo'shilsa**: Oxirgi admin qilingan va tasdiqlangan guruh do'konning asosiy buyurtma guruhi sifatida saqlanadi.
- **Bot guruhda admin bo'lmasa lekin oddiy a'zo bo'lsa**: Agar Telegram maxfiylik sozlamalari tufayli bot barcha yangilanishlarni ko'ra olmasa, bot admin qilingan zahoti o'z holatini faollashtiradi.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Tizim Telegram webhook yangilanishlarida (`my_chat_member` va guruh xabarlari) bot guruhga qo'shilgani yoki unga admin ruxsati berilganini avtomatik aniqlashi SHART.
- **FR-002**: Tizim aniqlangan guruh identifikatori (`chatId`) va guruh sarlavhasini (`title`) tegishli do'kon (Tenant) ma'lumotlariga avtomatik saqlashi SHART.
- **FR-003**: Bot guruhga muvaffaqiyatli ulanganda guruh ichiga ulanish muvaffaqiyatli yakunlangani haqida tasdiqlovchi xabar yuborishi SHART.
- **FR-004**: Agar bot guruhdan chiqarilsa (kicked/left) yoki adminlik ruxsati olib tashlansa, tizim do'kondagi guruh birikmasini (`telegramGroupId` va `telegramGroupTitle`) avtomatik `null` qilib tozalashi SHART.
- **FR-005**: Yangi buyurtma tushganda yoki buyurtma holati o'zgarganda, tizim do'kon egasining shaxsiy chatiga (`ownerChatId`) xabar yuborishni TO'XTATISHI va xabarlarni faqat ulangan Telegram guruhga (`telegramGroupId`) yuborishi SHART.
- **FR-006**: Buyurtma holati o'zgarganda (status change) Telegram guruhga to'liq buyurtma ma'lumotlari (yangi holat, buyurtma ID, mijoz, mahsulotlar va summa) aks etgan alohida yangi xabar yuborilishi SHART.
- **FR-007**: Mijozning o'ziga tegishli buyurtma holatlari bo'yicha bildirishnomalar mijozning shaxsiy chatiga yuborilishi saqlanib qolishi SHART.
- **FR-008**: Guruhga yuboriladigan buyurtma xabari o'z ichiga buyurtma raqami, mijoz ismi, telefon raqami, mahsulotlar ro'yxati, umumiy summa, to'lov turi va manzilni qamrab olishi SHART.
- **FR-009**: Agar Telegram guruh superguruhga migratsiya qilinsa (`migrate_to_chat_id`), tizim yangi guruh identifikatorini avtomatik yangilab qo'yishi SHART.
- **FR-010**: Agar do'konga guruh ulanmagan bo'lsa yoki xabar yuborishda Telegram API xatolik bersa, buyurtma berish jarayoni buzilmasdan davom etishi SHART.

### Key Entities *(include if feature involves data)*

- **Tenant (Do'kon)**: Do'kon ma'lumotlari modeli. Quyidagi maydonlarni o'z ichiga oladi yoki kengaytiradi:
  - `telegramGroupId` (yoki `groupChatId`): Do'konga ulangan Telegram guruhining unikal identifikatori (masalan, `-100...`).
  - `telegramGroupTitle`: Ulangan guruhning nomi.
  - `botToken`: Do'konning Telegram bot tokeni.
- **Order (Buyurtma)**: Buyurtma ma'lumotlari (raqam, mijoz ma'lumotlari, mahsulotlar, jami summa, manzil, status).
- **TelegramUpdate**: Telegram webhook orqali keluvchi voqea obyekti (`my_chat_member`, `message`, `chat`).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Do'kon egasi botni guruhga qo'shib admin qilgandan so'ng, 3 soniya ichida guruhga ulanish tasdiqlash xabari yuboriladi va tizim guruhni avtomatik taniydi.
- **SC-002**: Yangi buyurtma yaratilganda 100% holatda bildirishnoma do'kon egasining shaxsiy botiga emas, ulangan Telegram guruhga yo'naltiriladi.
- **SC-003**: Buyurtma statusi o'zgarganda guruhga yuborilgan xabarda 100% holatda to'liq buyurtma detallari aks etadi.
- **SC-004**: Guruhni ulash jarayonida do'kon egasi tomonidan hech qanday Chat ID yoki texnik kodni qo'lda kiritish talab etilmaydi (0% qo'lda kiritish).
- **SC-005**: Bot guruhdan chiqarilganda 1 soniya ichida do'kondagi guruh sozlamalari xatosiz tozalanadi.
- **SC-006**: Telegram tarmog'i yoki guruh xatoliklarida buyurtma yaratish API'si 0 ta uzilish yoki uzluksiz muvaffaqiyatli bajariladi (100% buyurtma saqlanish kafolati).

## Assumptions

- Har bir do'kon (tenant) o'zining alohida Telegram botiga (`botToken`) ega.
- Do'kon egasi botni guruhga qo'shish va unga admin huquqini berish vakolatiga ega.
- Guruhga yuboriladigan xabarlar barcha guruh a'zolariga ko'rinadi va menejerlar xabarlar orqali buyurtmalarni kuzatib boradilar.
- Kelajakda agar kerak bo'lsa bitta do'konga bir nechta guruh ulash talabi bo'lmaguncha, hozircha har bir do'kon uchun 1 ta asosiy buyurtma guruhi yetarli hisoblanadi.
