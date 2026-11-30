# API Shartnomasi: POS Savdo va Kassa Boshqaruvi (Tenant Admin API)

**Feature**: `003-pos-offline-sales`  
**Endpoint Asosi**: `/api/tenant-admin/pos`  
**Sarlavhalar (Headers)**: `Authorization: Bearer <jwt_token>`, `X-Tenant-Id: <tenant_id>`  

---

## 1. Kassa Nuqtalari (POS Registers)

### 1.1. Kassa nuqtalari ro'yxatini olish
- **Method**: `GET`
- **Path**: `/api/tenant-admin/pos/registers`
- **Response**: `200 OK`
  ```json
  [
    {
      "id": "670c10002000300040005001",
      "name": "Kassa 1 (Asosiy)",
      "code": "REG-01",
      "isActive": true,
      "currentShiftId": "670c1a2b3c4d5e6f7a8b9c01",
      "createdAt": "2026-10-14T08:00:00.000Z"
    },
    {
      "id": "670c10002000300040005002",
      "name": "Kassa 2 (Zal)",
      "code": "REG-02",
      "isActive": true,
      "currentShiftId": null,
      "createdAt": "2026-10-14T08:00:00.000Z"
    }
  ]
  ```

### 1.2. Yangi kassa nuqtasini qo'shish
- **Method**: `POST`
- **Path**: `/api/tenant-admin/pos/registers`
- **Request Body**:
  ```json
  {
    "name": "Kassa 2 (Zal)",
    "code": "REG-02"
  }
  ```
- **Response**: `201 Created`

---

## 2. Kassa Smenalari (Shift Management)

### 2.1. Smena ochish
- **Method**: `POST`
- **Path**: `/api/tenant-admin/pos/shifts/open`
- **Request Body**:
  ```json
  {
    "registerId": "670c10002000300040005001",
    "openingCash": 200000,
    "notes": "Ertalabki smena ochildi"
  }
  ```
- **Response**: `201 Created`
  ```json
  {
    "id": "670c1a2b3c4d5e6f7a8b9c01",
    "registerId": "670c10002000300040005001",
    "cashierId": "651a2b3c4d5e6f7a8b9c0d1e",
    "shiftNumber": 42,
    "status": "OPEN",
    "openedAt": "2026-10-14T08:00:00.000Z",
    "openingCash": 200000,
    "cashSales": 0,
    "cardSales": 0,
    "qrSales": 0,
    "totalSales": 0,
    "totalDiscounts": 0,
    "salesCount": 0,
    "refundsAmount": 0
  }
  ```
- **Xatoliklar**: `400 Bad Request` (Ushbu kassa apparatida avvalgi smena hali yopilmagan bo'lsa).

### 2.2. Joriy smena holati va X-Hisobot
- **Method**: `GET`
- **Path**: `/api/tenant-admin/pos/shifts/current?registerId=670c10002000300040005001`
- **Response**: `200 OK`
  ```json
  {
    "id": "670c1a2b3c4d5e6f7a8b9c01",
    "registerId": "670c10002000300040005001",
    "shiftNumber": 42,
    "status": "OPEN",
    "openedAt": "2026-10-14T08:00:00.000Z",
    "openingCash": 200000,
    "cashSales": 1450000,
    "cardSales": 890000,
    "qrSales": 320000,
    "totalSales": 2660000,
    "totalDiscounts": 45000,
    "salesCount": 18,
    "refundsAmount": 50000,
    "cashRefunds": 50000,
    "expectedCash": 1600000
  }
  ```
- **Response**: `200 OK` with `null` agar ochiq smena bo'lmasa.

### 2.3. Smenani yopish va Z-Hisobot
- **Method**: `POST`
- **Path**: `/api/tenant-admin/pos/shifts/close`
- **Request Body**:
  ```json
  {
    "shiftId": "670c1a2b3c4d5e6f7a8b9c01",
    "actualCash": 1600000,
    "notes": "Smena hisoboti topshirildi"
  }
  ```
- **Response**: `200 OK`
  ```json
  {
    "id": "670c1a2b3c4d5e6f7a8b9c01",
    "shiftNumber": 42,
    "status": "CLOSED",
    "closedAt": "2026-10-14T20:00:00.000Z",
    "openingCash": 200000,
    "totalSales": 2660000,
    "cashSales": 1450000,
    "cardSales": 890000,
    "qrSales": 320000,
    "totalDiscounts": 45000,
    "expectedCash": 1600000,
    "actualCash": 1600000,
    "discrepancy": 0,
    "refundsAmount": 50000
  }
  ```
- **Xatoliklar va Ogohlantirishlar**:
  - `400 Bad Request`: "Smena allaqachon yopilgan yoki topilmadi".
  - **Tafovut (Discrepancy)**: Agar `discrepancy !== 0` bo'lsa (kamomad yoki ortiqcha), tafovut qiymati Z-hisobotda va smenalar ro'yxatida rangli indikator bilan ko'rsatiladi hamda administrator panelida ogohlantirish sifatida aks ettiriladi (do'kon Telegram guruhi/ID si mavjud bo'lsa, xulosa Telegram orqali ham yuboriladi).

---

## 3. Mahsulotlarni Skanerlash va Qidiruv

### 3.1. Shtrix-kod bo'yicha tezkor qidiruv (< 1 soniya)
- **Method**: `GET`
- **Path**: `/api/tenant-admin/pos/products/scan?barcode=4780001234567`
- **Response**: `200 OK`
  ```json
  {
    "id": "66f1234567890abcdef12345",
    "name": "Koylak Erkaklar Slim Fit",
    "barcode": "4780001234567",
    "sku": "SHIRT-BLK-L",
    "price": 180000,
    "stockCount": 14,
    "variantId": "66f1234567890abcdef12399",
    "variantAttributes": {
      "Rang": "Qora",
      "O'lcham": "L"
    },
    "image": "https://cdn.example.com/shirt.jpg"
  }
  ```
- **Xatolik**: `404 Not Found` (Ushbu shtrix-kodga ega mahsulot topilmasa).

### 3.2. Mahsulotlarni matnli qidiruv
- **Method**: `GET`
- **Path**: `/api/tenant-admin/pos/products/search?q=koylak`
- **Response**: `200 OK` (Mahsulotlar va ularning variantlari ro'yxati).

---

## 4. POS Kassa Savdosi (Checkout)

### 4.1. Kassa Savdosini Rasmiylashtirish
- **Method**: `POST`
- **Path**: `/api/tenant-admin/pos/sales`
- **Request Body**:
  ```json
  {
    "registerId": "670c10002000300040005001",
    "items": [
      {
        "productId": "66f1234567890abcdef12345",
        "variantId": "66f1234567890abcdef12399",
        "quantity": 1,
        "price": 180000,
        "discountType": "percentage",
        "discountValue": 10,
        "discountAmount": 18000
      }
    ],
    "cartDiscountType": "amount",
    "cartDiscountValue": 2000,
    "paymentMethod": "SPLIT",
    "paymentBreakdown": {
      "cash": 100000,
      "card": 60000,
      "qr": 0,
      "change": 0
    },
    "customerPhone": "+998901234567",
    "notes": "Mijoz chegirma so'radi"
  }
  ```
- **Response**: `201 Created`
  ```json
  {
    "id": "670c55556666777788889999",
    "receiptNumber": "POS-20261014-0001",
    "channel": "pos",
    "totalAmount": 160000,
    "totalDiscount": 20000,
    "paymentMethod": "SPLIT",
    "paymentBreakdown": {
      "cash": 100000,
      "card": 60000,
      "qr": 0,
      "change": 0
    },
    "status": "COMPLETED",
    "createdAt": "2026-10-14T12:30:15.000Z",
    "receiptDetails": {
      "storeName": "Brend Kiyimlar Do'koni",
      "registerName": "Kassa 1 (Asosiy)",
      "cashierName": "Dilshod Karimov",
      "header": "Do'konimizga xush kelibsiz!",
      "footer": "Xaridingiz uchun rahmat! Qaytarish 14 kun ichida.",
      "paperWidth": 58,
      "items": [
        {
          "name": "Koylak Erkaklar Slim Fit (Qora / L)",
          "quantity": 1,
          "price": 180000,
          "discountAmount": 18000,
          "finalPrice": 162000
        }
      ],
      "subtotal": 180000,
      "cartDiscount": 2000,
      "total": 160000,
      "change": 0
    }
  }
  ```
- **Xatoliklar**:
  - `400 Bad Request`: "Mahsulot qoldig'i yetarli emas (Mavjud: 0, So'ralgan: 1)".
  - `400 Bad Request`: "Ushbu kassa apparatida faol smena topilmadi".
  - `400 Bad Request`: "To'lov summasi yakuniy summaga mos kelmadi".

---

## 5. Mahsulotni Qaytarish (Refunds)

### 5.1. Qaytarish amaliyotini bajarish
- **Method**: `POST`
- **Path**: `/api/tenant-admin/pos/refunds`
- **Request Body**:
  ```json
  {
    "orderId": "670c55556666777788889999",
    "registerId": "670c10002000300040005001",
    "items": [
      {
        "productId": "66f1234567890abcdef12345",
        "variantId": "66f1234567890abcdef12399",
        "quantity": 1,
        "price": 180000,
        "refundAmount": 160000
      }
    ],
    "refundPaymentMethod": "CASH",
    "reason": "O'lchami to'g'ri kelmadi"
  }
  ```
- **Response**: `200 OK`
  ```json
  {
    "success": true,
    "refundId": "670c99998888777766665555",
    "refundedAmount": 160000,
    "restoredStock": [
      {
        "productId": "66f1234567890abcdef12345",
        "variantId": "66f1234567890abcdef12399",
        "newStockCount": 15
      }
    ]
  }
  ```
- **Xatoliklar**:
  - `400 Bad Request`: "Qaytarilayotgan summa tanlangan to'lov turi bo'yicha chekda to'langan qoldiq summadan oshmasligi kerak".
  - `400 Bad Request`: "Qaytarilayotgan mahsulotlar soni chekdagi mavjud qoldiqdan oshib ketdi".
  - `400 Bad Request`: "Ushbu kassa apparatida faol smena topilmadi".

---

## 6. Kassirlar va POS Sozlamalari

### 6.1. Kassirlarni ro'yxatdan o'tkazish va boshqarish
- `GET /api/tenant-admin/pos/cashiers`: Barcha kassirlar ro'yxati.
- `POST /api/tenant-admin/pos/cashiers`: Yangi kassir yaratish:
  ```json
  {
    "email": "kassir1@magazin.uz",
    "password": "Password123!",
    "fullName": "Dilshod Karimov",
    "phone": "+998901234567",
    "permissions": {
      "canDiscount": true,
      "canRefund": false,
      "canCloseShift": true
    }
  }
  ```
- `PUT /api/tenant-admin/pos/cashiers/:id`: Kassir ruxsatlari yoki holatini yangilash.

### 6.2. POS Sozlamalari
- `GET /api/tenant-admin/pos/settings`: Chek va kassa sozlamalarini olish.
- `PUT /api/tenant-admin/pos/settings`: Yangilash (`receiptHeader`, `receiptFooter`, `receiptPaperWidth: 58 | 80`, `allowedPaymentMethods: ['CASH', 'CARD', 'QR', 'SPLIT']`, `enableBarcodeScanner`, `enableAutoPrintReceipt`).
