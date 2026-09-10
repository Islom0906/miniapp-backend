# Research & Technical Decisions: Telegram Guruh Bildirishnomalari

Ushbu hujjat Telegram botni guruhga ulash, webhook yangilanishlarini qayta ishlash va buyurtma bildirishnomalarini yo'naltirish bo'yicha texnik tadqiqotlar va arxitektura qarorlarini o'z ichiga oladi.

---

## 1. Telegram Webhook va `allowed_updates` Konfiguratsiyasi

### Qabul Qilingan Qaror (Decision)
`TelegramService.setBotWebhook` metodidagi `allowed_updates` parametriga `['message', 'my_chat_member', 'chat_member']` qiymatlarini kiritish.

### Asoslash (Rationale)
Telegram Bot API qoidalariga ko'ra, agar bot guruhga qo'shilsa, admin qilinsa yoki guruhdan chiqarilsa, Telegram ushbu hodisalarni `my_chat_member` yangilanishi orqali yuboradi. Hozirgi `allowed_updates: ['message']` konfiguratsiyasi `my_chat_member` hodisalarini qabul qilmaydi. Shuning uchun `my_chat_member` ni ruxsat etilgan ro'yxatga qo'shish shart.

### Ko'rib Chiqilgan Muqobil Variantlar (Alternatives Considered)
- **Faqat `message.new_chat_members` ni kutish**: Bot guruhga qo'shilganda har doim ham `new_chat_members` kelmasligi mumkin (ayniqsa katta superguruhlarda yoki bot admin qilinganda). `my_chat_member` esa Telegram tomonidan bot holati o'zgarganda kafolatlangan holda yuboriladi.

---

## 2. Guruhni Avtomatik Bog'lash va Ajratish (Auto-Link & Unlink) Logikasi

### Qabul Qilingan Qaror (Decision)
Webhook kontrolleri (`ClientTelegramWebhookController` yoki alohida ajratilgan webhook handler) `update.my_chat_member` hodisasini tekshiradi:
1. Agar `new_chat_member.status` qiymati `'administrator'` bo'lsa (yoki bot guruhga qo'shilib admin qilingan bo'lsa):
   - `chat.id` (masalan, `-1001234567890`) va `chat.title` olinadi.
   - Ushbu tenant ma'lumotlariga `telegramGroupId` va `telegramGroupTitle` saqlanadi.
   - Guruhga tasdiqlovchi xabar yuboriladi: *"✅ Ushbu guruh {do'kon nomi} do'koniga muvaffaqiyatli bog'landi! Yangi buyurtmalar va status o'zgarishlari shu guruhga yuboriladi."*
2. Agar `new_chat_member.status` qiymati `'kicked'`, `'left'`, `'restricted'` bo'lsa (yoki adminlik olib tashlansa):
   - Agar mavjud `telegramGroupId` o'sha `chat.id` ga teng bo'lsa, `telegramGroupId: null` va `telegramGroupTitle: null` qilib tozalanadi.

### Asoslash (Rationale)
Do'kon egasidan hech qanday texnik ID ko'chirish yoki buyruq yozish talab etilmaydi — shunchaki botni guruhga qo'shib admin qilish orqali butun jarayon avtomatlashadi.

### Ko'rib Chiqilgan Muqobil Variantlar (Alternatives Considered)
- **Guruhda `/connect` yoki maxsus token kiritish**: Do'kon egasiga qo'shimcha qadamlar yuklaydi va noqulaylik tug'diradi.

---

## 3. Superguruh Migratsiyasini Boshqarish (`migrate_to_chat_id`)

### Qabul Qilingan Qaror (Decision)
Webhook kontrollerida `message.migrate_to_chat_id` (yoki `migrate_from_chat_id`) yangilanishi kelganda, do'konning `telegramGroupId` qiymati avtomatik ravishda yangi superguruh ID'siga yangilanadi.

### Asoslash (Rationale)
Oddiy guruhlar hajmi oshganda yoki sozlamalar o'zgarganda Telegram ularni avtomatik ravishda supergroup ga aylantiradi va ularning Chat ID raqami o'zgaradi (`-` dan `-100...` ga). Bu hodisani ushlash bildirishnomalar uzilib qolmasligini kafolatlaydi.

---

## 4. Buyurtma Xabarlarini Yo'naltirish (Order Notification Routing)

### Qabul Qilingan Qaror (Decision)
`OrderService` ichida buyurtma yaratilganda va status yangilanganda:
1. `tenant.ownerChatId` ga yuborish butunlay to'xtatiladi.
2. Agar `tenant.telegramGroupId` mavjud bo'lsa, yangi buyurtma va status yangilanishi (to'liq buyurtma detallari bilan yangi xabar) guruhga `sendOrderNotification(botToken, tenant.telegramGroupId, message)` orqali yuboriladi.
3. Mijozning o'ziga (`client.telegramId`) bildirishnoma yuborish o'zgarishsiz saqlanadi.

### Asoslash (Rationale)
Foydalanuvchi talabiga to'liq mos keladi: do'kon egasining shaxsiy lichkasi tozalanadi, guruh barcha ma'lumotlarni qabul qiladi, mijoz esa o'z xarid holatini bilib turadi.
