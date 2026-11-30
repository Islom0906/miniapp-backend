# Texnik Tadqiqot va Arxitektura Qarorlari: POS Oflayn Savdo Moduli

**Feature**: `003-pos-offline-sales`  
**Sana**: 2026-10-14  
**Holat**: Yakunlangan (Completed)  

Ushbu hujjat `003-pos-offline-sales` spetsifikatsiyasi va 2026-10-14 clarification sessiyasi asosida barcha texnik noaniqliklar va arxitektura qarorlarini to'liq hal qiladi.

---

## 1. Savdo Kanallari va Tenant Modeli (Multi-Channel Architecture)

### Qaror (Decision)
- `Tenant` modeliga yangi `salesChannelMode` maydoni kiritiladi:
  - Qiymatlari: `'pos_only'` | `'online_only'` | `'hybrid'` (standart: `'hybrid'`).
- `TenantSchema` da `botToken` maydoni ixtiyoriy (`required: false`) qilinadi (agar do'kon `pos_only` bo'lsa, Telegram bot token kiritish majburiy emas).
- `miniapp-admin` frontendida:
  - Super Admin `/super-admin/tenants/:id` sahifasida har bir tenant uchun savdo kanalini tanlaydi va o'zgartiradi.
  - `Sidebar.jsx` va marshrutlash (routing) qatlamida `tenant.salesChannelMode` tahlil qilinadi:
    - Agar `pos_only` bo'lsa: Telegram botga xos bo'limlar (Bannerlar, Dizayn, Bot sozlamalari, Hamkorlar) yashiriladi; POS Kassa, Smenalar, Mahsulotlar, Buyurtmalar va POS Sozlamalari ko'rsatiladi.
    - Agar `online_only` bo'lsa: POS Kassa va Smenalar yashiriladi, faqat onlayn do'kon modullari ko'rsatiladi.
    - Agar `hybrid` bo'lsa: barcha modullar to'liq faol bo'ladi.

### Rationale
- An'anaviy jismoniy do'konlar Telegram bot ochmasdan ham tizimdan faqat kassa sifatida foydalana olishi lozim.
- Yagona kod bazasi orqali har xil tarifdagi va ehtiyojdagi mijozlarga xizmat ko'rsatish imkoniyati yaratiladi.

### Muqobillar (Alternatives Considered)
- *Alohida alohida backend/frontend loyihalari qilish*: Rad etildi, chunki yagona mahsulot va ombor bazasi (monolith modular) talab qilingan, microservice yoki alohida loyihalar ortiqcha ma'lumotlar duplikatsiyasi va sinxronizatsiya murakkabligini keltirib chiqaradi.

---

## 2. Kassa Nuqtalari (POS Registers) va Parallel Smenalar (Shift Management)

### Qaror (Decision)
- **Kassa Nuqtalari (`PosRegister`)**:
  - Har bir tenant bir nechta alohida kassa nuqtasiga ega bo'lishi mumkin (masalan: "Kassa 1", "Kassa 2", "VIP Kassa").
  - `PosRegister` modeli: `tenantId`, `name`, `code`, `isActive`, `currentShiftId`.
- **Parallel Smenalar (`PosShift`)**:
  - Har bir smena muayyan kassa nuqtasiga (`registerId`) va kassirga (`cashierId`) biriktiriladi.
  - Bir tenant doirasida bir nechta kassa apparatida parallel smenalar ochilishi mumkin, lekin bitta kassa apparatida (`registerId`) bir vaqtda faqat 1 ta ochiq smena bo'lishi mumkin (`{ tenantId: 1, registerId: 1, status: 'OPEN' }` unikal/qattiq tekshiriladi).
  - Har bir smena o'zining kassa g'aladoni (naqd tushumi) bo'yicha mustaqil yuritiladi.
  - Har bir kassa apparati kesimida mustaqil oraliq X-hisobot va smena yopilishida Z-hisobot shakllantiriladi.
- **Smena Ko'rsatkichlari**:
  - `openingCash`: kassa g'aladonidagi boshlang'ich naqd pul.
  - `cashSales`, `cardSales`, `qrSales`: to'lov turlari bo'yicha yig'indi (Nasiya v1 doirasidan chiqarilgan).
  - `totalSales`: jami savdo summasi.
  - `totalDiscounts`: smena davomida taqdim etilgan chegirmalar summasi.
  - `refundsAmount`: qaytarilgan jami summa, shu jumladan `cashRefunds`.
  - `expectedCash`: kutilayotgan naqd pul (`openingCash + cashSales - cashRefunds`).
  - `actualCash`: smenani yopishda kassir kiritgan haqiqiy naqd pul.
  - `discrepancy`: farq (`actualCash - expectedCash`), kamomad yoki ortiqcha pul.

### Rationale
- Ko'pgina jismoniy do'konlarda (supermarketlar, kiyim do'konlari) bir vaqtning o'zida bir nechta kassa apparati va bir nechta kassirlar parallel ishlaydi. Har bir kassa apparati o'z g'aladoni uchun javobgardir.

### Muqobillar (Alternatives Considered)
- *Faqat bitta global smena qilish*: Rad etildi, chunki FR-003 talabiga ko'ra do'konda bir nechta kassa apparatlari mustaqil smena ochishi va mustaqil X/Z-hisobot topshirishi shart.

---

## 3. Kassirlar Autentifikatsiyasi va Huquqlar Nazorati (Cashier Auth & RBAC)

### Qaror (Decision)
- Konstitutsiya V printsipi va 2026-10-14 clarification natijasiga ko'ra, kassirlar alohida PIN-kod jadvali orqali emas, balki tizimning to'liq foydalanuvchisi (`User`) sifatida tizimga kiradilar:
  - `User.role` enumiga `'CASHIER'` qo'shiladi (`'SUPER_ADMIN' | 'TENANT_ADMIN' | 'CASHIER'`).
  - Kassir shaxsiy login (telefon/email) va paroli orqali standart `/api/auth/login` endpointidan JWT token oladi.
  - Kassir foydalanuvchi profilida `tenantId` va kassa huquqlari (`permissions: { canDiscount: boolean, canRefund: boolean, canCloseShift: boolean }`) saqlanadi.
  - `TenantScopeGuard` va `RolesGuard` orqali kassir faqat o'z do'koni (`tenantId`) doirasida kassa operatsiyalarini bajarishi ta'minlanadi.
  - `miniapp-admin` ga kassir kirganida faqat `/app/pos` terminali va kassa amallari ko'rinadi (boshqa admin menyulari yashiriladi).

### Rationale
- Mavjud JWT va Passport autentifikatsiya infratuzilmasidan foydalanish xavfsizlikni oshiradi, rollar ajratilishini markazlashtiradi va parollarning xavfsiz bcrypt orqali saqlanishini kafolatlaydi.

### Muqobillar (Alternatives Considered)
- *Faqat 4 xonali PIN orqali tizimga kirmasdan imzolash*: Rad etildi, chunki bu do'kon boshqaruvida sessiya xavfsizligini ta'minlamaydi va Konstitutsiya V printsipiga (JWT Auth & RolesGuard) zid keladi.

---

## 4. Shtrix-kod Qidiruvi, Mahsulot Variantlari va Ombor Qoldig'i (Stock Concurrency)

### Qaror (Decision)
- **Mahsulot Variantlari (Variants) va Shtrix-kodlar**:
  - `Product` modeli (oddiy tovarlar uchun): `barcode?: string`, `sku?: string`, `stockCount: number`.
  - `ProductVariant` modeli (variantli tovarlar uchun): `barcode?: string`, `sku?: string`, `stockCount: number`.
  - Indekslar:
    - `{ tenantId: 1, barcode: 1 }`
    - `{ tenantId: 1, 'variants.barcode': 1 }`
    - `{ tenantId: 1, sku: 1 }`
    - `{ tenantId: 1, 'variants.sku': 1 }`
  - Skanerlash endpointi: `GET /api/tenant-admin/pos/products/scan?barcode=...`
    - Shtrix-kod kelganda avval asosiy mahsulot yoki uning variantlari ichidan mos keluvchisi 1 soniyadan kam vaqt ichida aniqlanadi va savatga qo'shish uchun variant ma'lumotlari (`variantId`, `attributes`, `price`, `stockCount`) bilan qaytariladi.
- **Bir vaqtda xarid va qoldiqdan chegirish (Concurrency & Race Condition Prevention)**:
  - Kassada savdo yakunlanganda yoki Mini Appda buyurtma tasdiqlanganda MongoDB atomik shartli yangilash operatsiyasi qo'llaniladi:
    - Oddiy mahsulot uchun:
      ```typescript
      const res = await ProductModel.updateOne(
        { _id: item.productId, tenantId, stockCount: { $gte: item.quantity }, isDeleted: false },
        { $inc: { stockCount: -item.quantity } }
      );
      ```
    - Variantli mahsulot uchun:
      ```typescript
      const res = await ProductModel.updateOne(
        { _id: item.productId, tenantId, 'variants._id': item.variantId, 'variants.stockCount': { $gte: item.quantity }, isDeleted: false },
        { $inc: { 'variants.$.stockCount': -item.quantity } }
      );
      ```
    - Agar `res.modifiedCount === 0` bo'lsa, xarid darhol to'xtatiladi va xatolik beriladi (`400 Bad Request: Yetarli tovar qoldig'i mavjud emas`).
  - Bu onlayn Mini App va oflayn kassa o'rtasida overselling (manfiy ombor qoldig'i) hosil bo'lishini 100% bartaraf etadi.

### Rationale
- MongoDB atomik filter-and-update operatsiyalari tranzaksiyalarning og'ir blokirovkasisiz juda yuqori tezlik va aniqlikni ta'minlaydi.

---

## 5. To'lov Turlari va Aralash To'lov (Split Payment)

### Qaror (Decision)
- **Qo'llab-quvvatlanadigan to'lov usullari**:
  - `CASH` (Naqd pul): kassir qabul qilgan summani kiritadi, tizim qaytimni (change) avtomatik hisoblaydi.
  - `CARD` (Bank kartasi / Terminal): Uzcard, Humo, Visa, Mastercard to'lovlari.
  - `QR` (Click, Payme, Uzum va h.k.): QR to'lov ilovalari orqali to'lov.
  - `SPLIT` (Aralash to'lov): mijoz bir qismini naqd, bir qismini karta yoki QR orqali to'lashi mumkin.
- **Nasiya (qarzga sotish)**: 2026-10-14 clarification sessiyasiga binoan v1 doirasidan to'liq chiqarilgan (`allowedPaymentMethods: ['CASH', 'CARD', 'QR', 'SPLIT']`).
- **To'lov Validatsiyasi**:
  - Savdo so'rovida to'langan summalar yig'indisi (`cash + card + qr - change`) chekdagi yakuniy summaga aynan teng bo'lishi shart.

---

## 6. Qo'lda Chegirmalar (Manual Discounts)

### Qaror (Decision)
- 2026-10-14 clarification sessiyasiga muvofiq, kassir quyidagi ikki darajada qo'lda chegirma bera oladi:
  1. **Tovarga oid chegirma (Item Discount)**: Muayyan mahsulot uchun foiz (`%`) yoki qat'iy summa (`UZS`) ko'rinishida chegirma.
  2. **Savat darajasidagi chegirma (Cart/Order Discount)**: Butun savatcha uchun foiz yoki qat'iy summa ko'rinishida umumiy chegirma.
- Chegirmalar hisob-kitobi:
  - Har bir tovar narxidan tovar chegirmasi ayiriladi.
  - Keyin umumiy savat chegirmasi proporsional yoki umumiy summaga qo'llaniladi.
  - Yakuniy to'lanadigan summa chekda, hisobotda va smenaning `totalDiscounts` maydonida aks etadi.
- Kassirning chegirma berish huquqi `permissions.canDiscount` orqali tekshiriladi.

---

## 7. Chek Chop Etish va Termal Printer Integratsiyasi

### Qaror (Decision)
- `miniapp-admin` da standart brauzer chop etish mexanizmi (`window.print()`) va CSS Print Stylesheet ishlatiladi:
  - 58mm termal qog'oz uchun: eni `58mm` (bosib chiqarish maydoni `48mm`), shrift `11px/12px monospace`, padding 0.
  - 80mm termal qog'oz uchun: eni `80mm` (bosib chiqarish maydoni `72mm`), shrift `12px/13px monospace`.
- Chek shablonida do'kon nomi, kassa nuqtasi nomi, smena raqami, chek raqami, sana/vaqt, kassir ismi, tovarlar va variantlar ro'yxati, chegirmalar, to'lov turlari va kassa pastki matni (footer) aks ettiriladi.
- To'lov yakunlangach print dialog avtomatik ochiladi (agar sozlamalarda `enableAutoPrintReceipt: true` bo'lsa) hamda buyurtmalar arxividan chekni istalgan vaqtda qayta chop etish (Re-print) mumkin bo'ladi.

### Rationale
- Hech qanday tashqi printer drayveri yoki oraliq server talab qilinmaydi. Brauzer orqali barcha standart USB/Bluetooth/LAN termal printerlar bilan mos keladi.
