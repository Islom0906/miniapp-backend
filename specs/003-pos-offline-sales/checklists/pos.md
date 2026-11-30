# POS Kassa va Savdo Jarayoni Talablari Sifati Nazorat Ro'yxati (Checklist): 003-pos-offline-sales

**Maqsad**: Oflayn kassa terminali (POS), savdo jarayoni, kassa smenalari, chegirmalar va chekka holatlar bo'yicha spetsifikatsiya talablarining sifati, to'liqligi, aniqligi va amalga oshirishga tayyorligini tekshirish (Requirements Quality Review).  
**Yaratilgan sana**: 2026-10-15  
**Spetsifikatsiya**: [spec.md](../spec.md) | **Reja**: [plan.md](../plan.md)  

**Eslatma**: Ushbu nazorat ro'yxati `/speckit-checklist` buyrug'i orqali shakllantirilgan bo'lib, talablar sifatini tekshirish uchun "inglizcha/o'zbekcha yozilgan talablarning unit testlari" vazifasini bajaradi.  
**Taqriz egaligi (Review Ownership)**: Mazkur hujjat taqrizchi (reviewer/arxitektor) tomonidan yuritiladi. Katakchaga `[x]` belgisi faqat taqrizchi talab sifat mezonini to'liq qanoatlantirilgan deb topganda qo'yiladi.  
**Belgining ma'nosi**: `[x]` belgisi dasturiy kod yozilganligini emas, balki talab spetsifikatsiyasining sifati tasdiqlanganligini anglatadi. Barcha yangi bandlar dastlab belgilanmagan (`[ ]`) holatda yaratiladi.  

---

## 1. Talablar To'liqligi (Requirement Completeness)

- [ ] CHK001 Kassa terminalida shtrix-kod skanerlanganda asosiy mahsulot bilan bir qatorda alohida variantlar (rang, o'lcham) qanday aniqlanishi va savatga tushishi talablari to'liq yoritilganmi? [Completeness, Spec §FR-019]
- [ ] CHK002 Bir vaqtda bir nechta kassa apparatlari (`PosRegister`) parallel smena ochganda ularning kassa raqami, terminal identifikatori va tushumlari qanday ajratilishi to'liq ko'rsatilganmi? [Completeness, Spec §FR-003]
- [ ] CHK003 Qo'lda chegirma berishda tovar darajasidagi chegirma va butun savat darajasidagi chegirma bir vaqtda qo'llanilganda ularning bir-biriga qo'shilish yoki ketma-ket hisoblanish tartibi spetsifikatsiyada to'liq belgilanganmi? [Completeness, Spec §FR-016]
- [ ] CHK004 Aralash to'lov (Split payment) vaqtida naqd pul, bank kartasi va QR to'lov summalari yig'indisi chekning yakuniy summasiga mos kelishi bo'yicha validatsiya qoidalari to'liq ifodalanganmi? [Completeness, Spec §FR-005]
- [ ] CHK005 Qaytarish (refund) amaliyotida faqat chekdagi ayrim tovarlar qisman qaytarilganda berilgan umumiy savat chegirmasi qaytariladigan summaga qanday ta'sir qilishi talablarda belgilanganmi? [Completeness, Spec §FR-009, Gap]
- [ ] CHK006 Kassir foydalanuvchisi tizimga kirganda uning vakolatlari (`canDiscount`, `canRefund`, `canCloseShift`) kassa terminali interfeysidagi qaysi tugmalarni yashirishi yoki faolsizlantirishi to'liq ko'rsatilganmi? [Completeness, Spec §FR-020]
- [ ] CHK007 Kassa smenasi yopilganda kassa g'aladonidagi kutilayotgan naqd pulni hisoblash formulasi (`openingCash + cashSales - cashRefunds`) spetsifikatsiyada to'liq aks ettirilganmi? [Completeness, Spec §FR-017]

---

## 2. Talablar Aniqligi va Bir Qiymatliligi (Requirement Clarity)

- [ ] CHK008 "Skaner qilinganda 1 soniyadan kam vaqtda savatchaga qo'shiladi" talabi mahalliy UI reaktivligi yoki backend orqali qidiruv javobi bilan aniq miqdoriy chegaralanganmi? [Clarity, Spec §SC-001, Spec §FR-004]
- [ ] CHK009 Qaytim (change) hisoblash qoidasi naqd to'lov qabul qilinganda aralash to'lov holatlari uchun aniq va bir qiymatli belgilanganmi? [Clarity, Spec §FR-016]
- [ ] CHK010 Chek kengligi (58mm va 80mm) uchun shrift o'lchami, qator belgilari sig'imi va chop etish maydoni (printable area) talablari aniq parametrlar bilan belgilanganmi? [Clarity, Spec §FR-006]
- [ ] CHK011 "Doimiy internet ulanishi (online-only) rejimida ishlash" talabi tarmoq uzilganda kassa savdo stolida qanday vizual ogohlantirish berilishini aniq ko'rsatganmi? [Clarity, Spec §FR-012, Spec §Edge Cases]
- [ ] CHK012 Chegirma berishda foizli chegirma uchun ruxsat etilgan maksimal chegirma chegarasi (masalan, 0% dan 100% gacha) spetsifikatsiyada aniq cheklanganmi? [Clarity, Spec §FR-016]
- [ ] CHK013 Z-hisobotda kamomad yoki ortiqcha naqd pul summasi tafovut (`discrepancy`) sifatida musbat yoki manfiy qiymatda ko'rsatilishi aniq yozilganmi? [Clarity, Spec §FR-017]

---

## 3. Talablar Muvofiqligi va Ziddiyatsizligi (Requirement Consistency)

- [ ] CHK014 Nasiya (qarzga sotish) to'lov turi v1 dan chiqarilganligi to'g'risidagi qaror spetsifikatsiyadagi barcha to'lov turlari va chek talablari bilan ziddiyatsiz uyg'unlashtirilganmi? [Consistency, Spec §FR-005, Clarification 2026-10-14]
- [ ] CHK015 Kassir autentifikatsiyasi login/parol orqali kirish deb belgilangani mavjud Konstitutsiya V printsipi (JWT Auth & RolesGuard) talablari bilan to'liq mos keladimi? [Consistency, Spec §FR-020, Constitution §V]
- [ ] CHK016 Bir do'konda bir nechta parallel kassa apparatlari (`PosRegister`) ishlashi talabi yagona ombor qoldig'i (FR-011) talabi bilan o'zaro ziddiyatsizmi? [Consistency, Spec §FR-003, Spec §FR-011]
- [ ] CHK017 `pos_only` rejimida ishlovchi do'konlar uchun bot token majburiy emasligi haqidagi talab tenant yaratish va yangilash qoidalari bilan izchilmi? [Consistency, Spec §FR-001, Spec §FR-014]

---

## 4. Qabul Qilish Mezonlarining O'lchanuvchanligi (Acceptance Criteria Quality)

- [ ] CHK018 Bitta xaridni rasmiylashtirish va chek chiqarish amali "15 soniyadan oshmasligi" mezoni kassir harakatlari va tizim javob berish vaqtlari bo'yicha obyektiv tekshirilishi mumkinmi? [Measurability, Spec §SC-002]
- [ ] CHK019 "POS savdosi yakunlangach Mini App vitrinasida qoldiq 2 soniya ichida yangilanishi" mezoni kesh yoki polling parametrlariga tayangan holda o'lchanishi mumkinmi? [Measurability, Spec §SC-003]
- [ ] CHK020 Kassa smenasini yopish va Z-hisobot shakllantirish jarayoni uchun belgilangan "3 soniyadan kam vaqt" talabi obyektiv o'lchanuvchanmi? [Measurability, Spec §SC-005]
- [ ] CHK021 Tizimning "bir vaqtning o'zida 100 tagacha faol savdo amaliyotlarini ziddiyatsiz qayta ishlashi" talabi aniq yuklama mezonlari bilan asoslanganmi? [Measurability, Spec §SC-004]

---

## 5. Stsenariylar Qamrovi (Scenario Coverage)

- [ ] CHK022 Kassir bir vaqtda ham tovar chegirmasini, ham savat chegirmasini qo'llagan holat uchun hisob-kitob va chek stsenariysi yoritilganmi? [Coverage, Spec §US2, Spec §US6]
- [ ] CHK023 Kassir kassa apparatini tanlab, smena ochmasdan tovar sotishga uringan holat uchun bloklash va yo'naltirish stsenariysi mavjudmi? [Coverage, Spec §US2, Spec §FR-017]
- [ ] CHK024 Oraliq X-hisobot olish stsenariysida joriy savdolar, tushumlar va chegirmalar smenani yopmagan holda ekranga chiqarilishi talabi ko'rsatilganmi? [Coverage, Spec §FR-017, Spec §US6]
- [ ] CHK025 Bir kassa apparatida smena ochiq turgan vaqtda boshqa kassir xuddi shu kassa apparatida ikkinchi smena ochishga uringan holat stsenariysi qamrab olinganmi? [Coverage, Spec §FR-003, Gap]
- [ ] CHK026 Mahsulot savatga qo'shilgandan so'ng, to'lov oynasida mijoz xarid miqdorini o'zgartirishi yoki savatni tozalashi stsenariysi belgilanganmi? [Coverage, Spec §US6]

---

## 6. Chekka Holatlar va Tiklanish Qamrovi (Edge Case & Recovery Coverage)

- [ ] CHK027 Savdo jarayonida yoki to'lov tasdiqlanayotgan daqiqada internet aloqasi uzilib qolsa, tizim tranzaksiyani to'xtatishi va kassa uzluksizligini qanday ta'minlashi aniq yozilganmi? [Edge Case, Spec §Edge Cases, Spec §FR-012]
- [ ] CHK028 Omborda oxirgi 1 dona tovar qolganda, bir vaqtning o'zida ham POS kassada, ham Telegram Mini Appda to'lov qilinganda qoldiq poygasi (race condition) va manfiy zaxira xatoligi qanday bartaraf etilishi ko'rsatilganmi? [Edge Case, Spec §Edge Cases, Spec §SC-006]
- [ ] CHK029 Smena yopilishida kassadagi haqiqiy naqd pul bilan tizimdagi kutilayotgan summa o'rtasida kamomad yoki ortiqcha tafovut aniqlanganda tizim kimga va qanday bildirishnoma berishi belgilanganmi? [Edge Case, Spec §Edge Cases]
- [ ] CHK030 Shtrix-kodi yo'q yoki o'lchovli/vaznli tovarlar uchun kassir tezkor tovarlar paneli yoki matnli qidiruv orqali tovar qo'shishi chekka holati talablarda yechilganmi? [Edge Case, Spec §Edge Cases]
- [ ] CHK031 Termal printer ulanmagan, qog'ozi tugagan yoki nosoz bo'lgan holatda chekni keyinchalik buyurtmalar arxividan qayta chop etish (Re-print) imkoniyati talablarda ko'zda tutilganmi? [Edge Case, Spec §Edge Cases, Spec §FR-018]
- [ ] CHK032 Aralash to'lov (naqd + karta) qilingan chekdagi tovar qaytarilganda (refund), tizim qaysi to'lov usulidan qancha pul qaytarilishini aniqlash tartibini belgilaganmi? [Edge Case, Spec §Edge Cases]

---

## 7. No-funksional Talablar va Xavfsizlik (Non-Functional & Security Requirements)

- [ ] CHK033 POS terminali interfeysida mahsulot qidirish va savat amallari uchun 60 fps reaktivlik hamda < 100ms javob berish talabi belgilanganmi? [Non-Functional, Spec §SC-007]
- [ ] CHK034 Chek chiqarish oynasi (Print dialog) to'lov tasdiqlangach 500ms ichida tayyor ko'rinishda ochilishi bo'yicha talab aniqlanganmi? [Non-Functional, Spec §SC-008]
- [ ] CHK035 Kassir o'z akkauntiga biriktirilgan `tenantId` dan boshqa begona do'kon kassa apparatlari, smenalari yoki mahsulotlarini ko'ra olmasligi xavfsizlik talabi sifatida qat'iy belgilanganmi? [Security, Spec §FR-020, Constitution §II]
- [ ] CHK036 Kassir faqat sotish huquqiga ega bo'lganda (`canRefund: false`), qaytarish amalini bajarishga uringanda ruxsat berilmaganligi xatosi ko'rsatilishi talab qilinganmi? [Security, Spec §FR-020, Spec §US4]

---

## 8. Bog'liqliklar va Taxminlar (Dependencies & Assumptions)

- [ ] CHK037 Kassa terminali uchun standart USB/Bluetooth shtrix-kod skaneri va 58mm/80mm ESC/POS printeri mavjudligi haqidagi taxmin hujjatlashtirilganmi? [Assumption, Spec §Assumptions]
- [ ] CHK038 V1 ko'lamida davlat soliq idoralari virtual kassa (OFD) integratsiyasi talab etilmasligi haqidagi chegara aniq qayd etilganmi? [Dependency, Spec §FR-013]
- [ ] CHK039 V1 da ko'p filialli taqsimot va alohida omborlar emas, yagona umumiy do'kon/ombor modeli qabul qilinganligi bog'liqlik sifatida aks ettirilganmi? [Assumption, Spec §FR-011]

---

## 9. Noaniqliklar va Bo'shliqlar (Ambiguities & Gaps)

- [ ] CHK040 Kassir kassa terminalida uzoq vaqt harakatsiz turganda (idle state) kassa sessiyasi avtomatik qulflanishi yoki ochiq qolishi haqida talab mavjudmi? [Gap]
- [ ] CHK041 Qaytarish amaliyoti bajarilganda chekning asl to'lov summasidan ortiqcha miqdorda pul qaytarilishini bloklovchi chegara qoidasi spetsifikatsiyada mavjudmi? [Gap]
- [ ] CHK042 Shtrix-kod skaneri bir vaqtda 2 marta tez bosilganda savatga tovar adashib 2 marta qo'shilib ketishining oldini oluvchi debouncing talabi mavjudmi? [Gap]

---

## Qo'shimcha Izohlar (Notes)

- Taqrizchi har bir bandni spetsifikatsiya matni bo'yicha mustaqil tekshirib, talab to'liq va aniq yozilganligiga ishonch hosil qilgach `[x]` belgisini qo'yadi.
- Agar biror band bo'yicha talab noaniq yoki yetarli bo'lmasa, uni belgilanmagan (`[ ]`) holda qoldirib, [spec.md](../spec.md) ga tegishli aniqlik kiritilishi talab etiladi.
- `/speckit-implement` buyrug'i ushbu nazorat ro'yxatidagi sifat mezonlarini tekshiruv darvozasi (quality gate) sifatida inobatga oladi, lekin uning katakchalarini o'zi o'zgartirmaydi.
- Bandlar tartib raqamlari (CHK001 dan CHK042 gacha) qulay havola berish uchun qat'iy ketma-ketlikda raqamlangan.
