# Telegram Guruh Bildirishnomalari Talablar Sifati Checklist: notifications.md

**Purpose**: Telegram botni guruhga avtomatik ulash va buyurtma bildirishnomalarini yo'naltirish talablarining to'liqligi, aniqligi va izchilligini tekshirish
**Created**: 2026-09-10
**Feature**: [spec.md](../spec.md)

**Note**: Ushbu custom checklist talablar sifatini baholash uchun tekshiruvchi (reviewer) vositasidir.
**Review Ownership**: Ushbu checklist tekshiruvchiga tegishli talablar sifati artefaktidir. Biror band `[x]` qilib faqat talablar sifati mezoniga javob berishi tasdiqlangandagina belgilanadi.
**Marker Semantics**: `[x]` belgisi talabning yozilish sifati qanoatlantirilganini bildiradi, dastur kodi tayyorligini emas.

## 1. Talablar To'liqligi (Requirement Completeness)

- [x] CHK001 Bot guruhga admin qilinganda aniqlanishi va saqlanishi kerak bo'lgan barcha ma'lumotlar (chatId, title) to'liq belgilanganmi? [Completeness, Spec §FR-001, §FR-002]
- [x] CHK002 Guruhga yuboriladigan yangi buyurtma xabarida aks etishi shart bo'lgan barcha maydonlar (raqam, mijoz, telefon, mahsulotlar, jami summa, manzil, to'lov turi) to'liq sanab o'tilganmi? [Completeness, Spec §FR-008]
- [x] CHK003 Buyurtma statusi o'zgarganda yuboriladigan yangilanish xabari tarkibi va yangi status ko'rinishi to'liq belgilanganmi? [Completeness, Spec §FR-006]
- [x] CHK004 Mijozning shaxsiy botiga yuboriladigan xabarlar saqlanib qolishi sharti spetsifikatsiyada to'liq qamrab olinganmi? [Completeness, Spec §FR-007]

## 2. Talablar Aniqligi (Requirement Clarity)

- [x] CHK005 Bot guruhdan chiqarilganda (`left`, `kicked`) yoki adminlik bekor qilinganda qaysi maydonlar qanday qiymatga keltirilishi aniq ifodalanganmi? [Clarity, Spec §FR-004]
- [x] CHK006 Do'kon egasining shaxsiy lichkasiga xabar yuborish to'xtatilishi qaysi holatlarga taalluqli ekani (yangi buyurtma va status o'zgarishi) aniq ajratilganmi? [Clarity, Spec §FR-005]
- [x] CHK007 Xabarlar formati va HTML parse_mode talablari shartnomada aniq ko'rsatilganmi? [Clarity, Spec §Contracts]

## 3. Chekka Holatlar va Bardoshlilik Qamrovi (Edge Cases & Resilience Coverage)

- [x] CHK008 Telegram guruh superguruhga migratsiya qilinganda (`migrate_to_chat_id`) yangi chat ID'ni o'zlashtirish talabi belgilanganmi? [Coverage, Spec §FR-009]
- [x] CHK009 Telegram API ishlamay qolganda yoki bot bloklanganda buyurtma saqlanishi to'xtab qolmasligi (non-blocking) talabi aniq yozilganmi? [Coverage, Spec §FR-010]
- [x] CHK010 Do'konga hali guruh ulanmagan holatda buyurtma xabari qanday qayta ishlanishi belgilanganmi? [Edge Case, Spec §FR-010]

## 4. Talablar Izchilligi va Mosligi (Requirement Consistency)

- [x] CHK011 Spetsifikatsiya, Reja (plan.md) va Shartnomalar (contracts/) orasida atamalar (`telegramGroupId`, `telegramGroupTitle`) bir xil va ziddiyatsizmi? [Consistency]
- [x] CHK012 Yangi buyurtma va status o'zgarishlarida guruhga yangi xabar yuborish qoidasi barcha hujjatlarda mos keladimi? [Consistency, Spec §Clarifications]

## 5. Qabul Qilish Mezonlarining O'lchanuvchanligi (Acceptance Criteria Quality)

- [x] CHK013 Muvaffaqiyat mezonlari (3 soniyada bog'lash, 100% buyurtma kafolati, 0% qo'lda ID kiritish) obyektiv tekshiriladigan qilib shakllantirilganmi? [Measurability, Spec §SC-001, §SC-004]

## Notes

- Ushbu checklist talablar sifati reviewer tomonidan tasdiqlanishi uchun xizmat qiladi
- Barcha bandlar dastlab belgilanmagan (`[ ]`) holatda bo'ladi
- `/speckit-implement` ushbu tekshiruv holatini o'qiydi, lekin belgilarni o'zgartirmaydi
