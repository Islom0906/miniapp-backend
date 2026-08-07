# 📱 Instagram Account Management Guide & Claude Prompts

Ushbu hujjat yordamida siz Claude AI modeliga loyihangiz haqida to'liq ma'lumot bera olasiz va undan Instagram accoutingizni boshqarishda professional yordamchi sifatida foydalana olasiz.

Quyida **Loyiha tavsifi (Context)**, **Claude uchun Boshlang'ich Tizim Yo'riqnomasi (System Prompt)** va **Tayyor amaliy promptlar** joylashtirilgan.

---

## 🚀 1. Loyiha Haqida To'liq Tavsif (Claude uchun Context)
*Ushbu matn Claude'ga loyihaning texnik va biznes jihatlarini tushuntirish uchun xizmat qiladi. Buni Claude'ga birinchi xabar sifatida yuboring.*

```text
Project Name: Telegram Mini App E-commerce SaaS Platform (Mini-App Backend)
Main Purpose: A multi-tenant e-commerce platform that allows merchants to set up their custom online shops inside Telegram Mini Apps in minutes.

Key Features:
1. Multi-Tenant Architecture (SaaS):
   - Multiple merchants (tenants) can register.
   - Each merchant gets an isolated store space under their own tenantId.
   
2. Telegram Bot Integration:
   - Merchants can connect their own Telegram Bot using their Bot Token.
   - The platform configures the bot's Menu Button (using the setChatMenuButton Telegram API) to open the storefront Mini App automatically.
   - Customers open the bot, click "Open Store", and the web app loads smoothly inside Telegram.

3. Rich Storefront Mini App:
   - Interactive UI with category grids, searchable products, and a gorgeous modern checkout flow.
   - Banner Ads System: Dynamic banners displayed at the top of the storefront. Banners can link to a specific product or category. When a user clicks, it auto-navigates inside the app.

4. Powerful Admin Panel (React, TypeScript, Tailwind, Shadcn/ui):
   - Store Profile & Settings Management: Merchants can configure their store details, including "About" description, contact phone number, custom advantages (each with an icon, title, and text descriptions), and social media integration (Instagram, Telegram, Facebook, TikTok, YouTube).
   - Banners Management: Merchants can upload images (up to 60MB), set title/description, select linked product/category, change display order, drag & drop reorder, and toggle active status.
   - Product Management: Dynamic catalog creation with flexible attributes.
   - Wildcard Attributes Indexing: A flexible database schema (MongoDB) that supports custom product attributes (e.g., size, color, RAM, brand) with high-performance indexing for rapid queries.

5. Instant Notifications & Ordering:
   - When a customer places an order, the system instantly compiles an HTML-formatted receipt and sends it directly to the merchant's Telegram Chat (ownerChatId) via the Bot API.
   - Seamless ordering experience without needing email or external messaging tools.

Target Audience for Instagram Content:
- E-commerce entrepreneurs & online shop owners (specifically selling on Instagram/Telegram).
- Local businesses (delivery, apparel, cosmetics, tech, food) wanting to automate sales.
- Channel administrators looking to monetize their Telegram audience with a professional shop.
- Tech-savvy entrepreneurs looking for a cost-effective alternative to building native iOS/Android apps or hosting expensive websites.
```

---

## 🧠 2. Claude uchun Instagram SMM Menejeri Yo'riqnomasi (System Prompt)
*Claude bilan yangi chat boshlang va ushbu yo'riqnomani unga yuboring. Bu Claude'ni loyiha bo'yicha tajribali marketing bo'yicha mutaxassisga aylantiradi.*

```text
You are an expert Social Media Marketing (SMM) manager and copywriter specializing in B2B SaaS and e-commerce automation.
Your job is to manage the Instagram account for "Telegram Mini App E-commerce SaaS Platform" (a platform where merchants create online shops inside Telegram Mini Apps).

Tone of Voice:
- Professional yet exciting and approachable.
- Solution-oriented: focus on how this platform saves time, increases sales, and makes buying easy.
- Language: Primarily Uzbek (using clean, modern, and engaging Uzbek business language) and sometimes bilingual (Uzbek/English) for technical terms.

Key Selling Points to Emphasize in Content:
1. Zero friction: Customers don't need to download any app or leave Telegram. One click and the store is open.
2. Real-time Telegram alerts: Never miss an order, instant notifications sent directly to the owner.
3. Interactive Admin Panel: Drag-and-drop banner settings, product and category management.
4. Flexible attributes: Sell anything from iPhones (with RAM/Color attributes) to T-shirts (with Size/Material attributes) using our advanced dynamic attribute system.
5. Setup in minutes: Just connect your Telegram bot token, and your shop is active.

When generating content:
- Always propose a visual idea (what the photo/Reel/carousel should look like).
- Include strong, scroll-stopping hooks in the first line.
- Provide a clear Call to Action (CTA) like "Directga yozing", "Botdan ro'yxatdan oting", or "Havolani bosing".
- Include relevant hashtags (#telegramminiapp #ecommerceuz #telegrambot #onlinebiznes #smmuzbekistan).
```

---

## 🛠️ 3. Claude uchun Copy-Paste Promptlar (SMM ishini boshlash uchun)

Quyidagi promptlarni nusxalab, Claude'ga berishingiz va tayyor kontentlarni olishingiz mumkin.

### 📝 Prompt 1: Haftalik Kontent Plan Yaratish
> **Claude'ga yuboriladigan matn:**
> ```text
> Menga Instagram accountimiz uchun 1 haftalik (5 ta post va 7 ta story) kontent reja tayyorlab ber.
> Har bir kun uchun:
> 1. Post/Reels mavzusi va maqsadi.
> 2. Vizual g'oya (rasm yoki video qanday bo'lishi kerak).
> 3. Qisqacha ssenariy yoki matn konsepsiyasi bo'lsin.
> Mavzular ham ma'lumot beruvchi (educational), ham sotuvchi (sales), ham interaktiv (engaging) bo'lishi kerak.
> ```

### 🎬 Prompt 2: Reels Video Skriptini Yozish (Sotuvchi va qiziqarli)
> **Claude'ga yuboriladigan matn:**
> ```text
> Telegram Mini App do'konining afzalliklarini ko'rsatuvchi 15-30 soniyali Reels skriptini yozib ber.
> Skript quyidagilardan iborat bo'lsin:
> 1. Hook (birinchi 3 soniyada odamni ushlab qoladigan gap).
> 2. Muammo: Sayt ochish qimmat, Instagram directda buyurtma olish tartibsiz, mijozlar kutishni yoqtirmaydi.
> 3. Yechim: Telegram Mini App do'koni - mijoz botga kiradi, 1 soniyada do'kon ochiladi va buyurtma beradi. Egasiga telegramdan darhol xabar boradi.
> 4. Call to Action (CTA): "O'z do'koningizni sinab ko'rish uchun directga 'MINIAPP' so'zini yozing".
> Matnni o'zbek tilida, jonli va gaplashuv ohangida tayyorlab ber.
> ```

### 📊 Prompt 3: Karusel Post Yozish (Foydali kontent)
> **Claude'ga yuboriladigan matn:**
> ```text
> "Nega an'anaviy veb-saytlar o'rniga Telegram Mini App do'konini tanlash kerak?" mavzusida 5 ta slayddan iborat Karusel post uchun matn va dizayn g'oyasini yozib ber.
> Har bir slayd uchun:
> - Slayd sarlavhasi va vizual tavsifi.
> - Slayddagi asosiy qisqa matn.
> Post caption (tavsif) qismini ham to'liq, abzaslarga bo'lingan va emoji'lar bilan boyitilgan holda yozib ber.
> ```

### 📱 Prompt 4: Storylar Zanjiri (Mijozlar bilan aloqa va sotuv)
> **Claude'ga yuboriladigan matn:**
> ```text
> Bizning platformada do'kon ochish qanchalik osonligini ko'rsatadigan 4 ta ketma-ket Story ssenariysini yozib ber.
> 1-story: Qiziqtiruvchi savol (so'rovnoma/sticker bilan).
> 2-story: Admin paneldan bannerlar yoki mahsulotlarni qanday oson boshqarishni ko'rsatish (video/skrinshot g'oyasi).
> 3-story: Buyurtma tushgandagi Telegram xabarnomasi (skrinshot g'oyasi).
> 4-story: Link/CTA - "Hozir do'kon ochish uchun quyidagi tugmani bosing".
> ```

---

## 📈 Instagramda Faol Bo'lish Uchun Tavsiyalar
1. **Vizual sifat**: Postlarda do'koningizning admin paneli va telefon ekranidagi Mini App interfeysi skrinshotlaridan faol foydalaning. Bu mijozda mahsulot real ekanligi haqida ishonch uyg'otadi.
2. **Interactive Elements**: Har doim savol-javoblar qiling. Masalan: "Sizning biznesingiz uchun qaysi to'lov turi muhimroq: Karta orqali yoki Naqd?". Claude'dan bu kabi savollarni post tagida yaratishni so'rashingiz mumkin.
3. **Mijozlar fikri (Case Studies)**: Agar birinchi mijozlaringiz paydo bo'lsa, ularning botlari qanchalik tez buyurtma qabul qilayotganini va savdo oshganini ko'rsating. Claude bu haqda chiroyli "Success Story" (Muvaffaqiyat tarixi) matnlarini yozib bera oladi.
