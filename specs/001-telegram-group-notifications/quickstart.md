# Quickstart & Verification Guide: Telegram Guruh Bildirishnomalari

Ushbu qo'llanma Telegram guruh bildirishnomalari funksionalligini tekshirish va sinash tartibini o'z ichiga oladi.

---

## 1. Dastlabki Talablar (Prerequisites)
- Ishga tushirilgan MongoDB va NestJS backend serveri (`npm run start:dev`).
- Mavjud tenant va unga biriktirilgan Telegram Bot (`botToken`).
- Telegram dasturi va test guruhi.

---

## 2. Tekshirish Ssenariylari (Verification Scenarios)

### Ssenariy 1: Botni Guruhga Qo'shish va Auto-Link Tekshiruvi
1. Telegramda yangi guruh yarating (masalan, "Test Do'kon Guruhi").
2. Do'kon botini guruhga qo'shing va unga **Administrator** huquqini bering.
3. **Kutilgan natija**:
   - Bot guruhga: *"✅ Ushbu guruh do'konga muvaffaqiyatli bog'landi!"* xabarini yuboradi.
   - Bazadagi `Tenant` hujjatida `telegramGroupId` va `telegramGroupTitle` qiymatlari paydo bo'ladi.

### Ssenariy 2: Yangi Buyurtma Yaratilganda Guruhga Xabar Borishi
1. Mini App orqali (yoki `POST /api/v1/store/orders`) yangi buyurtma yuboring.
2. **Kutilgan natija**:
   - Guruhga yangi buyurtma detallari (mijoz, mahsulotlar, summa, manzil) bilan formatlangan xabar keladi.
   - Do'kon egasining shaxsiy Telegram lichkasiga ortiqcha xabar bormaydi.

### Ssenariy 3: Buyurtma Holati O'zgarganda Guruhga Xabar Borishi
1. Do'kon admin paneli (yoki `PATCH /api/tenant-admin/orders/:id/status`) orqali buyurtma holatini `IN_PROCESS` yoki `DELIVERED` ga o'zgartiring.
2. **Kutilgan natija**:
   - Guruhga yangi status va to'liq buyurtma detallari aks etgan yangi xabar keladi.

### Ssenariy 4: Bot Guruhdan Chiqarilganda Unlink Bo'lishi
1. Guruh sozlamalaridan botni a'zolikdan yoki adminlikdan chiqaring.
2. **Kutilgan natija**:
   - Bazadagi `Tenant` hujjatida `telegramGroupId` `null` holatiga o'tadi.
