# Contract: Telegram Guruh Buyurtma Bildirishnomalari

Ushbu shartnoma buyurtma yaratilganda va status o'zgarganda Telegram guruhga yuboriladigan xabarlarning formati va parametrlarini belgilaydi.

---

## 1. Yangi Buyurtma Xabari Formati (New Order)

```html
🛍 <b>YANGI BUYURTMA #{orderNumber}</b>

👤 <b>Mijoz:</b> {clientName}
📞 <b>Telefon:</b> {clientPhone}
📍 <b>Manzil:</b> {shippingAddress}
💳 <b>To'lov turi:</b> {paymentType}
🚚 <b>Yetkazib berish:</b> {deliveryType}

📦 <b>Mahsulotlar:</b>
1. {productTitle} ({variantTitle}) — {quantity} x {price} {currency} = {itemTotal} {currency}
2. {productTitle} — {quantity} x {price} {currency} = {itemTotal} {currency}

💵 <b>Jami summa:</b> {totalAmount} {currency}
📊 <b>Holati:</b> 🟡 Yangi (NEW)
```

---

## 2. Buyurtma Statusi O'zgargandagi Xabar Formati (Status Update)

```html
🔄 <b>BUYURTMA HOLATI YANGILANDI #{orderNumber}</b>

📊 <b>Yangi holat:</b> {statusEmoji} {statusName}

👤 <b>Mijoz:</b> {clientName}
📞 <b>Telefon:</b> {clientPhone}
📍 <b>Manzil:</b> {shippingAddress}
💳 <b>To'lov turi:</b> {paymentType}

📦 <b>Mahsulotlar:</b>
1. {productTitle} — {quantity} x {price} {currency}

💵 <b>Jami summa:</b> {totalAmount} {currency}
```

---

## 3. Parametrlar va Shartlar
- **Xabar yuborish kanali**: `TelegramService.sendOrderNotification(botToken, tenant.telegramGroupId, messageHtml)`
- **Parse mode**: `HTML`
- **Xatolik yuz berganda**: Agar Telegram API `400/403/500` xatolik qaytarsa, server tranzaksiyani to'xtatmaydi, buyurtma muvaffaqiyatli saqlanadi va xatolik `Logger.error` orqali qayd etiladi.
