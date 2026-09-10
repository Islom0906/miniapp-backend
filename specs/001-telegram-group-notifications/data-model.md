# Data Model: Telegram Guruh Bildirishnomalari

Ushbu hujjat Telegram guruh bildirishnomalari funksionalligi uchun ma'lumotlar modeli va tuzilmalarini tavsiflaydi.

---

## 1. Sxema O'zgarishlari (Schema Changes)

### `Tenant` Sxemasi (`src/modules/tenant/schemas/tenant.schema.ts`)

Mavjud `Tenant` Mongoose sxemasiga quyidagi maydonlar qo'shiladi:

| Maydon | Tipi | Majburiy | Standart Qiymat | Tavsif |
|--------|------|----------|-----------------|--------|
| `telegramGroupId` | `Number` | Yo'q | `null` | Ulangan Telegram guruhining Chat ID identifikatori (masalan, `-1001234567890`). |
| `telegramGroupTitle` | `String` | Yo'q | `null` | Ulangan Telegram guruhining sarlavhasi/nomi. |

```typescript
// Tenant Schema qo'shimchalari:
@Prop({ type: Number, required: false, default: null })
telegramGroupId?: number;

@Prop({ type: String, required: false, default: null })
telegramGroupTitle?: string;
```

---

## 2. Telegram Webhook Yangilanishlari (Payload Entities)

### `MyChatMemberUpdate` (Telegram Webhook Update)
Telegram bot guruhga qo'shilganda, chiqarilganda yoki admin huquqi berilganda keladigan obyekt:

```json
{
  "update_id": 123456789,
  "my_chat_member": {
    "chat": {
      "id": -1002345678901,
      "title": "Do'kon Buyurtmalari Guruhi",
      "type": "supergroup"
    },
    "from": {
      "id": 987654321,
      "is_bot": false,
      "first_name": "Do'kon Egasi"
    },
    "date": 1725960000,
    "old_chat_member": {
      "user": { "id": 12345, "is_bot": true, "first_name": "StoreBot" },
      "status": "member"
    },
    "new_chat_member": {
      "user": { "id": 12345, "is_bot": true, "first_name": "StoreBot" },
      "status": "administrator",
      "can_be_edited": false,
      "can_manage_chat": true,
      "can_change_info": true,
      "can_post_messages": true,
      "can_edit_messages": true,
      "can_delete_messages": true,
      "can_invite_users": true,
      "can_restrict_members": true,
      "can_pin_messages": true,
      "can_promote_members": false,
      "can_manage_video_chats": true,
      "is_anonymous": false
    }
  }
}
```

### `MigrationUpdate` (Supergroup Migratsiyasi)
Oddiy guruh supergroup ga aylanganda keladigan xabar:

```json
{
  "update_id": 123456790,
  "message": {
    "message_id": 45,
    "chat": {
      "id": -1001234567890,
      "type": "supergroup",
      "title": "Do'kon Buyurtmalari"
    },
    "migrate_to_chat_id": -1001234567890,
    "migrate_from_chat_id": -987654321
  }
}
```

---

## 3. Holatlar O'zgarishi (State Transitions)

```mermaid
stateDiagram-v2
    [*] --> Unlinked : Bot yaratildi / Guruh yo'q
    Unlinked --> Linked : Bot guruhga qo'shildi va Admin qilindi (my_chat_member: administrator)
    Linked --> Migrated : Guruh supergroup bo'ldi (migrate_to_chat_id)
    Migrated --> Linked : telegramGroupId yangilandi
    Linked --> Unlinked : Bot guruhdan chiqarildi yoki Adminlik olindi (my_chat_member: left/kicked/restricted)
```
