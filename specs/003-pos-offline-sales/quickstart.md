# Quickstart & Tekshirish Qo'llanmasi: POS Oflayn Savdo Moduli

**Feature**: `003-pos-offline-sales`  
**Sana**: 2026-10-14  
**Holat**: Amalga oshirishga tayyor (Ready for Implementation)  

Ushbu qo'llanma POS oflayn savdo moduli, kassa apparatlari, kassirlar tizimi va `miniapp-admin` frontend integratsiyasini to'liq sinovdan o'tkazish hamda tekshirish ketma-ketligini taqdim etadi.

---

## 1. Dastlabki Talablar (Prerequisites)

1. **MongoDB**: MongoDB 6+ ishga tushirilgan bo'lishi kerak.
2. **Backend**:
   ```bash
   cd /home/islom/WebstormProjects/miniapp-backend
   npm run build
   npm run start:dev
   ```
3. **Frontend (miniapp-admin)**:
   ```bash
   cd /home/islom/WebstormProjects/miniapp-admin
   npm run dev
   ```

---

## 2. Tekshirish Stsenariylari (Validation Scenarios)

### Stsenariy 1: Savdo Kanalini O'zgartirish (Super Admin)
1. Brauzerda `http://localhost:5173/admin/login` oching va SuperAdmin sifatida kiring.
2. `/super-admin/tenants` ro'yxatidan istalgan do'konni tanlab `TenantDetail` ga kiring.
3. "Savdo Kanali" bo'limida kanalni `Gibrid (POS + Mini App)` yoki `Faqat POS` deb tanlang va saqlang.
4. **Kutilgan natija**: Sozlama muvaffaqiyatli saqlanadi. Tenant admin sifatida kirganda sidebar menyusi savdo kanaliga mos ravishda yangilanadi (`pos_only` da botga xos menyular yashiriladi).

---

### Stsenariy 2: Kassa Nuqtasi va Kassir Xodimini Yaratish
1. Tenant Admin sifatida kiring va `/app/settings` sahifasidagi "POS Sozlamalari" bo'limiga o'ting.
2. "Kassa Apparatlari" bo'limida yangi kassa qo'shing:
   - Nomi: `Kassa 1 (Asosiy)`
   - Kodi: `REG-01`
3. "Kassirlar" bo'limida yangi xodim yarating:
   - Ismi: `Dilshod Karimov`
   - Logini (email/telefon): `kassir1@magazin.uz`
   - Paroli: `Password123!`
   - Ruxsatlar: Chegirma berish: `Ha`, Qaytarish: `Ha`, Smenani yopish: `Ha`.
4. **Kutilgan natija**: Kassa apparati va kassir foydalanuvchisi bazada saqlanadi.

---

### Stsenariy 3: Mahsulot va Variantlarga Shtrix-kod Kiritish
1. Tenant Admin sifatida `/app/products` sahifasiga o'ting.
2. Yangi tovar qo'shing yoki mavjudini tahrirlang:
   - Nomi: `Koylak Erkaklar Slim Fit`
   - Asosiy narx: `180,000 UZS`
   - Variantlar:
     - Variant 1 (Qora / L): Shtrix-kod: `4780001234567`, SKU: `SHIRT-BLK-L`, Ombor qoldig'i: `10 dona`.
     - Variant 2 (Oq / M): Shtrix-kod: `4780001234568`, SKU: `SHIRT-WHT-M`, Ombor qoldig'i: `5 dona`.
3. Saqlang.
4. **Kutilgan natija**: Mahsulot va variantlar mustaqil shtrix-kod va sonli zaxiralari bilan saqlanadi.

---

### Stsenariy 4: Kassir Kirishi va Kassa Smenasini Ochish
1. Tizimdan chiqib, yangi yaratilgan kassir akkaunti (`kassir1@magazin.uz` / `Password123!`) bilan kiring.
2. **Kutilgan natija**: Kassir avtomatik `/app/pos` (Kassa Terminali) sahifasiga yo'naltiriladi.
3. Kassa apparatini tanlang (`Kassa 1 (Asosiy)`).
4. "Kassa smenasini ochish" dialogi chiqadi:
   - Boshlang'ich kassa qoldig'i: `100,000 UZS`
   - "Smenani ochish" tugmasini bosing.
5. **Kutilgan natija**: Kassa smenasi `OPEN` holatiga o'tadi va savdo stoli faollashadi.

---

### Stsenariy 5: Tezkor Skanerlash, Chegirma va Aralash To'lov
1. Kassa savdo stolida shtrix-kod maydoniga `4780001234567` ni skanerlang yoki kiriting.
2. **Kutilgan natija**: Mahsulotning "Qora / L" varianti 1 soniyadan kam vaqt ichida savatga qo'shiladi (narxi `180,000 UZS`).
3. Tovarga `10%` chegirma bering (chegirma `18,000 UZS` bo'lib, tovar summasi `162,000 UZS` bo'ladi).
4. "To'lov" tugmasini bosing (`F9` yoki `Space`).
5. To'lov modalida:
   - To'lov turi: `Aralash to'lov (Split)`
   - Naqd pul: `100,000 UZS`
   - Karta: `62,000 UZS`
6. "Tasdiqlash va Chek chiqarish" tugmasini bosing.
7. **Kutilgan natija**:
   - Savdo cheki shakllanadi (`POS-20261014-0001`).
   - Brauzer chop etish oynasi (Print dialog) 58mm/80mm formatida ochiladi.
   - Tanlangan variant qoldig'i `10 - 1 = 9 dona` ga kamayadi.

---

### Stsenariy 6: Ombor Qoldig'i Sinxronizatsiyasi
1. Telegram Mini App vitrinasida yoki API orqali mahsulot variantini tekshiring:
   `GET /api/v1/store/products/:id`
2. **Kutilgan natija**: "Qora / L" varianti qoldig'i darhol `9 dona` deb aks etadi.

---

### Stsenariy 7: Tovarni Qaytarish (Refund)
1. `/app/orders` sahifasiga o'ting va "Oflayn POS Savdolari" filtrini tanlang.
2. Oxirgi chekni ochib, tovar bo'yicha "Qaytarish" tugmasini bosing:
   - Qaytarish sababi: `O'lchami to'g'ri kelmadi`
   - Qaytarish to'lov usuli: `Naqd pul`
3. Tasdiqlang.
4. **Kutilgan natija**:
   - Tovarning 1 donasi yana zaxiraga qaytadi (qoldiq `10 dona` bo'ladi).
   - Chek statusi `REFUNDED` ga o'zgaradi.
   - Smena hisobotida qaytarilgan summa `refundsAmount` va `cashRefunds` da aks etadi.

---

### Stsenariy 8: Smenani Yopish va Z-Hisobot
1. `/app/pos` sahifasida "Smenani yopish" tugmasini bosing.
2. Kassadagi naqd pulni sanab kiriting (`100,000 UZS` = boshlang'ich 100k + naqd savdo 100k - naqd qaytarish 100k (agar to'liq qaytarilgan bo'lsa)).
3. "Z-Hisobotni tasdiqlash va yopish" tugmasini bosing.
4. **Kutilgan natija**:
   - Smena holati `CLOSED` ga o'tadi.
   - Kamomad/ortiqcha farq (`discrepancy = 0`) Z-hisobotda tasdiqlanadi.
   - Kassa apparati bo'sh holatga o'tadi va yangi smenaga tayyor bo'ladi.
