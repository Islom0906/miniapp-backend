# API Kontrakti: Admin Avtomatik Tarjima (Admin Translate API)

Ushbu kontrakt do'kon administratori yoki super admin uchun matnlarni avtomatik tarzda rus va ingliz tillariga tarjima qilib beruvchi markazlashgan API endpointini belgilaydi.

## Endpoint: Paket Tarjima (Batch Translate)

- **URL**: `/api/tenant-admin/translate`
- **Metod**: `POST`
- **Autentifikatsiya**: `Bearer JWT` (Tenant Admin yoki Super Admin)
- **Ruxsatlar**: `tenant_admin`, `super_admin`

### Request Body

Content-Type: `application/json`

```json
{
  "texts": {
    "title": "Erkaklar qishki kurtkasi",
    "text": "Issiq va shamolga chidamli kurtka",
    "option_names": ["Rang", "O'lcham"],
    "option_values": ["Qora", "Oq", "Katta", "O'rta"]
  }
}
```

#### Maydonlar tavsifi:
- `texts` (object, majburiy): Kalit-qiymat ko'rinishidagi obyekt. Qiymat oddiy qator (`string`) yoki qatorlar massivi (`string[]`) bo'lishi mumkin. Barcha kiritilgan matnlar sukut bo'yicha o'zbek (`uz`) tilida hisoblanadi.

---

### Muvaffaqiyatli Javob (200 OK)

Content-Type: `application/json`

```json
{
  "ru": {
    "title": "Мужская зимняя куртка",
    "text": "Теплая и ветрозащитная куртка",
    "option_names": ["Цвет", "Размер"],
    "option_values": ["Черный", "Белый", "Большой", "Средний"]
  },
  "en": {
    "title": "Men's winter jacket",
    "text": "Warm and windproof jacket",
    "option_names": ["Color", "Size"],
    "option_values": ["Black", "White", "Large", "Medium"]
  }
}
```

---

### Xatolik Javoblari

#### 400 Bad Request
Matnlar obyekti yuborilmagan yoki noto'g'ri formatda bo'lsa:
```json
{
  "statusCode": 400,
  "message": ["texts must be an object", "texts should not be empty"],
  "error": "Bad Request"
}
```

#### 401 Unauthorized
Foydalanuvchi tizimga kirmagan yoki JWT tokeni eskirgan:
```json
{
  "statusCode": 401,
  "message": "Unauthorized"
}
```

#### 502 / 503 Bad Gateway / Service Unavailable
Tashqi tarjima xizmati vaqtinchalik javob bermasa:
```json
{
  "statusCode": 503,
  "message": "Tarjima xizmati vaqtincha ishlamayapti. Iltimos, keyinroq qayta urinib ko'ring yoki qo'lda kiriting.",
  "error": "Service Unavailable"
}
```
