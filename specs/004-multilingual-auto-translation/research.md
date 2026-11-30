# Phase 0 Research: Ko'p tilli kontent, avtomatik tarjima va bazaviy migratsiya

Ushbu tadqiqot hujjati loyihada ko'p tilli maydonlar (`uz`, `ru`, `en`), avtomatik tarjima (`google-translate-api-x`), MongoDB agregatsiyalari va xavfsiz bazaviy migratsiyani amalga oshirish bo'yicha texnik qarorlarni belgilaydi.

## 1. Avtomatik Tarjima Kutubxonasi va Integratsiya Strategiyasi

### Texnik Qaror
- **Kutubxona**: `google-translate-api-x` (zamonaviy, bepul va barqaror Google Translate mijozi).
- **Arxitektura**: `src/modules/translate/` moduli ostida alohida `TranslateService` va `TranslateController` (`POST /api/tenant-admin/translate`) shakllantiriladi.
- **Paketli (Batch) Tarjima**: Kutubxona qatorlar va massivlarni bir so'rovda qabul qiladi. Frontenddan kelgan barcha matnlar (`title`, `text`, `options`, `filters` va h.k.) yagona so'rovda qabul qilinib, `Promise.all` orqali rus (`ru`) va ingliz (`en`) tillariga parallel tarjima qilinadi.

### Asoslash
- Barcha modullar (`Product`, `Category`, `Banner`) uchun alohida tarjima endpointlari yaratilmaydi; bitta umumiy servis barcha formalar uchun xizmat qiladi (DRY prinsipi).
- Parallel tarjima (`Promise.all`) 3 soniyalik muvaffaqiyat mezonini (SC-001) to'liq ta'minlaydi.
- Tashqi API xatoliklari (rate-limit, timeout) `HttpException` (aniq xato xabari) orqali ushlanadi, asosiy kiritilgan o'zbekcha matnlar esa aslo buzilmaydi.

### Ko'rib chiqilgan Muqobillar
- *Rasmiy Google Cloud Translation API*: Narxi qimmat va API kalit talab qiladi; loyihaning joriy talablariga `google-translate-api-x` to'liq mos keladi.
- *Har bir model ichida alohida tarjima metodi*: Kodning haddan tashqari takrorlanishiga va boshqaruvning qiyinlashuviga olib kelardi.

---

## 2. MongoDB Agregatsiyalari va Til Proyeksiyalash Strategiyasi

### Texnik Qaror
- Storefront (Telegram Mini App) so'rovlarida mijoz yuborgan `lang` parametri (`uz`, `ru`, `en`) bo'yicha MongoDB Aggregation Pipeline (`$project` yoki `$addFields`) orqali dinamik maydon proyeksiyasi qo'llaniladi.
- **Universal Til Proyeksiyasi Logikasi**:
  - Agar `lang === 'ru'`:
    ```javascript
    title: {
      $ifNull: [
        { $cond: [{ $in: ["$title_ru", ["", null]] }, null, "$title_ru"] },
        "$title"
      ]
    }
    ```
  - Agar `lang === 'en'`:
    ```javascript
    title: {
      $ifNull: [
        { $cond: [{ $in: ["$title_en", ["", null]] }, null, "$title_en"] },
        "$title"
      ]
    }
    ```
  - Agar `lang === 'uz'` yoki ko'rsatilmagan bo'lsa:
    ```javascript
    title: "$title"
    ```
- **Nested Strukturalar (`options`, `filters`)**:
  `$map` operatori orqali massiv elementlari ichidagi nomlar va qiymatlar tanlangan tilga almashtiriladi, prefiksli maydonlar esa yakuniy javobdan chiqarib yuboriladi.
- Barcha modullarda qayta ishlatish uchun `src/common/utils/multilingual-projection.util.ts` yordamchi funksiyalari yaratiladi.

### Asoslash
- Tilga moslab ma'lumotlarni o'zgartirish Node.js xotirasida (JSON loop) emas, MongoDB server darajasida agregatsiya orqali amalga oshiriladi. Bu so'rov vaqtini 0.5s (500ms) dan oshmasligini kafolatlaydi.
- Frontend ma'lumotlar tuzilmasi (kalitlar) 100% o'zgarmaydi (`title`, `text`, `name`, `description` shaklida qoladi), mijoz ilovasida yangi maydonlarni o'zgartirish talab etilmaydi.

### Ko'rib chiqilgan Muqobillar
- *Node.js da `ret` obyektini transformatsiya qilish (JSON mapping)*: Katta hajmdagi kataloglar va ko'p foydalanuvchili so'rovlarda CPU yuklamasini oshirardi.

---

## 3. Universal Ko'p Tilli Qidiruv (Storefront Search)

### Texnik Qaror
- Mini App qidiruvida (`q` yoki `search`), so'rov matni barcha tillar bo'yicha parallel tekshiriladi:
  ```typescript
  const searchRegex = new RegExp(search, 'i');
  const searchMatch = {
    $or: [
      { title: searchRegex },
      { title_ru: searchRegex },
      { title_en: searchRegex },
      { text: searchRegex },
      { text_ru: searchRegex },
      { text_en: searchRegex },
    ],
  };
  ```
- Topilgan hujjatlar keyingi `$project` bosqichida so'ralgan tilga mos proyeksiyalanadi.

### Asoslash
- Xaridor rus tilini tanlab turib ham mahsulot nomini o'zbekcha yoki aksincha qidirishi mumkin. Universal qidiruv mijozga tovar topilmasligi muammosini 100% bartaraf etadi.

---

## 4. Bazaviy Migratsiya (`migrate-mongo`) Strategiyasi

### Texnik Qaror
- `migrations/20261031150000-add-multilingual-fields.js` migratsiya fayli yaratiladi.
- **`up` migratsiya**:
  - `products`: `{ title_ru: { $exists: false } }` bo'lgan yozuvlarga `{ title_ru: null, title_en: null, text_ru: null, text_en: null }` o'rnatiladi.
  - `categories`: `{ name_ru: { $exists: false } }` bo'lgan yozuvlarga `{ name_ru: null, name_en: null }` o'rnatiladi.
  - `banners`: `{ title_ru: { $exists: false } }` bo'lgan yozuvlarga `{ title_ru: null, title_en: null, description_ru: null, description_en: null }` o'rnatiladi.
- **`down` migratsiya**:
  - Qo'shilgan yangi `_ru` va `_en` maydonlari `$unset` orqali tozalab tashlanadi.

### Asoslash
- Tashqi Google API chaqirilmaydi — millionlab yozuvlar mavjud bo'lsa ham migratsiya bir necha soniyada muvaffaqiyatli va bexato (idempotent) bajariladi.
- Zaxira mexanizmi (fallback) sababli, maydonlar `null` bo'lganida ham Mini App o'zbekcha matnni xatosiz ko'rsatadi.

---

## 5. Xulosa va Keyingi Qadamlar

Barcha noaniqliklar va arxitektura tanlovlari yechildi.
- Phase 1 doirasida `data-model.md`, `contracts/` va `quickstart.md` loyihalashtiriladi.
