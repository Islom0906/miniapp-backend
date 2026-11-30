# API Shartnomasi: Savdo Kanallari Modullarini Boshqarish

**Feature**: `003-pos-offline-sales`  
**Endpoint Asosi**: `/api/super-admin/tenants` va `/api/tenant-admin/tenant`  

---

## 1. Super Admin: Do'kon Savdo Kanalini O'zgartirish

### 1.1. Savdo kanalini yangilash
- **Method**: `PUT`
- **Path**: `/api/super-admin/tenants/:id/sales-channel`
- **Headers**: `Authorization: Bearer <super_admin_jwt>`
- **Request Body**:
  ```json
  {
    "salesChannelMode": "pos_only" // "pos_only" | "online_only" | "hybrid"
  }
  ```
- **Response**: `200 OK`
  ```json
  {
    "id": "66f001122334455667788990",
    "name": "Super Savdo Do'koni",
    "salesChannelMode": "pos_only",
    "subscriptionStatus": "ACTIVE",
    "updatedAt": "2026-10-14T12:00:00.000Z"
  }
  ```
- **Validatsiya**:
  - `salesChannelMode`: faqat `pos_only`, `online_only`, `hybrid` qiymatlarini qabul qiladi.

---

## 2. Tenant Admin: Do'kon Profilini Olish

### 2.1. Tenant Profilida Savdo Kanali va POS Ma'lumotlarini Olish
- **Method**: `GET`
- **Path**: `/api/tenant-admin/tenant/profile`
- **Headers**: `Authorization: Bearer <tenant_jwt>`
- **Response**: `200 OK`
  ```json
  {
    "id": "66f001122334455667788990",
    "name": "Super Savdo Do'koni",
    "salesChannelMode": "hybrid",
    "currency": "UZS",
    "botToken": "123456:ABC-DEF...",
    "posSettings": {
      "receiptHeader": "Do'konimizga xush kelibsiz!",
      "receiptFooter": "Xaridingiz uchun rahmat! Qaytarish 14 kun ichida.",
      "receiptPaperWidth": 58,
      "allowedPaymentMethods": ["CASH", "CARD", "QR", "SPLIT"],
      "enableBarcodeScanner": true,
      "enableAutoPrintReceipt": true
    }
  }
  ```
