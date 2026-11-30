# UI va Frontend Shartnomasi: miniapp-admin POS Integratsiyasi

**Feature**: `003-pos-offline-sales`  
**Ilova**: `miniapp-admin` (Vite + React + Tailwind + Ant Design)  
**Sana**: 2026-10-14  

Ushbu shartnoma `miniapp-admin` ilovasida amalga oshiriladigan barcha frontend o'zgarishlari, yangi marshrutlar, sahifalar va komponentlar xulq-atvorini belgilaydi.

---

## 1. Marshrutlar va Foydalanuvchi Huquqlari (Routes & RBAC)

| Marshrut | Rol / Huquq | Sahifa / Komponent | Tavsif |
|---|---|---|---|
| `/super-admin/tenants/:id` | SuperAdmin | `TenantDetail.tsx` | Do'kon savdo kanali rejimini (`pos_only`, `online_only`, `hybrid`) sozlash bloki |
| `/app/pos` | TenantAdmin, Cashier | `pages/PosTerminal.tsx` | Kassa savdo stoli (kassa apparatini tanlash, smena ochish/yopish, shtrix-kod skan, savat, chegirmalar, to'lov, chek chop etish) |
| `/app/pos/shifts` | TenantAdmin, Cashier | `pages/PosShifts.tsx` | Kassa apparatlari bo'yicha smenalar arxivi, oraliq X-hisobot va Z-hisobot |
| `/app/orders` | TenantAdmin | `pages/Orders.jsx` | "Barchasi", "Onlayn (Mini App)", "Oflayn (POS Kassa)" kanallar filtri, kassa chekini ko'rish, qayta chop etish va qaytarish (refund) |
| `/app/products` | TenantAdmin | `pages/Products.tsx` / `ProductForm.tsx` | Mahsulot va uning har bir varianti uchun shtrix-kod (barcode), artikul (SKU) va ombor qoldig'ini boshqarish |
| `/app/settings` | TenantAdmin | `pages/Settings.jsx` | "POS Sozlamalari" tab (chek rekvizitlari, 58mm/80mm o'lchami, to'lov usullari, kassa apparatlari va kassir xodimlarini yaratish) |

---

## 2. Kassir Kirishi va Navigatsiya Mantiqi (`Sidebar.jsx` & `ProtectedRoute.jsx`)

1. **Kassir Kirishi (`Role: CASHIER`)**:
   - Kassir `/admin/login` sahifasi orqali o'z login va paroli bilan kiradi.
   - Kirgach, unga faqat `/app/pos` va `/app/pos/shifts` sahifalariga kirish ruxsati beriladi.
   - Boshqa admin sahifalari (Sozlamalar, Foydalanuvchilar, SuperAdmin bo'limlari) kassirga ko'rsatilmaydi va yo'naltirilganda bloklanadi.

2. **Savdo Kanaliga Qarab Menyuni Filtrlash (`Sidebar.jsx`)**:
   ```javascript
   const isPosAllowed = tenant?.salesChannelMode === 'pos_only' || tenant?.salesChannelMode === 'hybrid';
   const isOnlineAllowed = tenant?.salesChannelMode === 'online_only' || tenant?.salesChannelMode === 'hybrid';

   // Agar pos_only bo'lsa:
   // - POS Kassa (/app/pos) -> KO'RINADI
   // - Smenalar (/app/pos/shifts) -> KO'RINADI
   // - Mahsulotlar (/app/products) -> KO'RINADI
   // - Buyurtmalar / Cheklar (/app/orders) -> KO'RINADI
   // - Sozlamalar (/app/settings) -> KO'RINADI
   // - Bannerlar, Bot Dizayn, Hamkorlar -> YASHIRILADI
   ```

---

## 3. POS Kassa Terminali Komponenti (`PosTerminal.tsx`)

### 3.1. Interfeys Tuzilishi (Layout)
- **Yuqori panel**:
  - Kassa apparatini tanlash darchasi (masalan, "Kassa 1 (Asosiy)").
  - Faol smena holati va raqami (#42).
  - Mas'ul kassir ismi.
  - "X-Hisobot" va "Smenani Yopish" tugmalari.
- **Chap panel (60% kenglik)**:
  - Shtrix-kod kiritish maydoni (doimiy avtomatik fokus, skaner signallarini tutadi).
  - Qidiruv maydoni (nomi, SKU yoki toifa bo'yicha).
  - Tezkor tovarlar / toifalar paneli (rasmli kartalar, bosilganda variant mavjud bo'lsa variant tanlash modali chiqadi, aks holda to'g'ridan-to'g'ri savatga qo'shiladi).
- **O'ng panel (40% kenglik)**:
  - Faol savatcha ro'yxati:
    - Mahsulot nomi va varianti (masalan, "Koylak Erkaklar - Qora / L").
    - Soni (`+` / `-` tugmalari yoki qo'lda raqam kiritish).
    - Asl narxi, tovar chegirmasi (`%` yoki summa) va qator yakuniy summasi.
  - Umumiy savat chegirmasi kiritish tugmasi (`Chegirma berish`).
  - Jami to'lov summasi (katta shriftda).
  - "To'lovni qabul qilish" asosiy tugmasi (`F9` yoki `Space/Enter`).
  - "Savatni tozalash" tugmasi (`Esc`).

---

## 4. To'lov Modali (`PaymentModal.tsx`)

- **Ruxsat etilgan to'lov turlari**:
  - `Naqd pul`: Kassir qabul qilgan summani kiritadi, qaytim (change) real-vaqtda hisoblanadi.
  - `Bank kartasi (Terminal)`: Uzcard, Humo, Visa va h.k.
  - `QR to'lov`: Click, Payme, Uzum.
  - `Aralash to'lov (Split)`: Qisman naqd, qisman karta yoki QR to'lov summalari kiritiladi.
- *(Eslatma: Nasiya / qarzga sotish v1 doirasidan chiqarilgan)*.
- **Tasdiqlash va Chek**:
  - "Tasdiqlash va Chop etish" bosilganda backendga savdo so'rovi yuboriladi.
  - Muvaffaqiyatli saqlangach, brauzerning chop etish dialogi (`window.print()`) avtomatik ochiladi.
  - Savat tozalanadi va fokus shtrix-kod kiritish maydoniga qaytariladi.

---

## 5. Chek Chop Etish Shablon Shartnomasi (`ReceiptPrintTemplate.tsx`)

CSS `@media print` orqali 58mm va 80mm formatlar uchun shablon:

```css
@media print {
  body * {
    visibility: hidden;
  }
  #pos-receipt-print-area, #pos-receipt-print-area * {
    visibility: visible;
  }
  #pos-receipt-print-area {
    position: absolute;
    left: 0;
    top: 0;
    width: 58mm; /* Sozlamaga qarab 80mm */
    font-family: 'Courier New', monospace;
    font-size: 12px;
    line-height: 1.2;
    padding: 2mm;
    margin: 0;
  }
}
```

### Chek Mazmuni:
1. Do'kon nomi va kassa sozlamalaridagi sarlavha (Header)
2. Kassa apparati nomi ("Kassa 1") va Smena raqami (#42)
3. Chek raqami: `POS-20261014-0001`
4. Sana, vaqt va kassir ismi-sharifi
5. Tovarlar va tanlangan variantlar ro'yxati (Nomi, Soni x Narxi, Chegirma, Jami)
6. Jami hisob (Subtotal), Umumiy chegirma (Discount), To'langan summa (Total)
7. To'lov turi (`Naqd`, `Karta`, `QR`, `Aralash`) va Qaytim puli
8. Pastki minnatdorchilik matni (Footer)
