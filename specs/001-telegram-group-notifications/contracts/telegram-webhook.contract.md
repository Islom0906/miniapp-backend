# Contract: Telegram Webhook Hodisalarini Qayta Ishlash

Ushbu shartnoma Telegram botdan keluvchi webhook so'rovlarining tuzilishi va serverning ularga javob qaytarish tartibini belgilaydi.

---

## Endpoint
- **URL**: `POST /api/v1/store/telegram/webhook/:tenantId`
- **Content-Type**: `application/json`
- **Javob**: `200 OK` `{ "ok": true }`

---

## Kiruvchi Hodisalar (Incoming Events)

### 1. Bot Guruhga Admin Qilinganda (`my_chat_member`)
```json
{
  "update_id": 10001,
  "my_chat_member": {
    "chat": {
      "id": -1001928374650,
      "title": "Do'kon Guruhi",
      "type": "supergroup"
    },
    "new_chat_member": {
      "status": "administrator"
    }
  }
}
```
**Server Harakati**:
1. `tenantId` bo'yicha do'konni topadi.
2. `tenant.telegramGroupId = -1001928374650`, `tenant.telegramGroupTitle = "Do'kon Guruhi"` qiymatlarini saqlaydi.
3. Guruhga tabrik va tasdiq xabarini yuboradi.

---

### 2. Bot Guruhdan Chiqarilganda / Adminlik Bekor Qilinganda (`my_chat_member`)
```json
{
  "update_id": 10002,
  "my_chat_member": {
    "chat": {
      "id": -1001928374650,
      "type": "supergroup"
    },
    "new_chat_member": {
      "status": "left" // yoki "kicked" yoki "restricted"
    }
  }
}
```
**Server Harakati**:
1. Agar do'konda `telegramGroupId === -1001928374650` bo'lsa:
2. `telegramGroupId = null` va `telegramGroupTitle = null` ga tushiradi.

---

### 3. Superguruh Migratsiyasi (`message`)
```json
{
  "update_id": 10003,
  "message": {
    "chat": {
      "id": -1001928374650,
      "title": "Do'kon Guruhi"
    },
    "migrate_to_chat_id": -1001928374650
  }
}
```
**Server Harakati**:
1. Do'kondagi `telegramGroupId` qiymatini yangi `migrate_to_chat_id` bilan almashtiradi.
