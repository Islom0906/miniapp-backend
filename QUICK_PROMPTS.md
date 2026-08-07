# 🚀 Quick Copy-Paste Prompts for Banner Admin Panel

## 📋 Prompt 1: Complete Admin Panel (Single Prompt)

```
Create a complete Banner Management admin panel using React 18, TypeScript, Tailwind CSS, and Shadcn/ui.

BACKEND API:
Base URL: http://localhost:4100/api
Auth: JWT Bearer Token

Endpoints:
- GET /tenant-admin/banners - Get all banners
- POST /tenant-admin/banners - Create banner
- PATCH /tenant-admin/banners/:id - Update banner
- DELETE /tenant-admin/banners/:id - Delete banner
- PATCH /tenant-admin/banners/:id/toggle-active - Toggle active status
- POST /file/medias - Upload image (multipart/form-data)
- GET /tenant-admin/products - Get products for dropdown
- GET /tenant-admin/categories - Get categories for dropdown

BANNER TYPE:
{
  _id: string;
  imageId: { _id: string; url: string; name: string };
  linkType: 'product' | 'category';
  linkId: string;
  link: string;
  linkedProduct?: { _id: string; title: string; price: number };
  linkedCategory?: { _id: string; name: string };
  title?: string;
  description?: string;
  isActive: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

FEATURES:
1. Banner List Page:
   - Grid view of all banners
   - Show: image, title, link type, linked item, status
   - Actions: Edit, Delete, Toggle Active
   - Statistics: Total, Active, Inactive counts
   - Empty state when no banners

2. Create/Edit Banner Modal:
   - Image upload (drag & drop, max 60MB)
   - Image preview
   - Link type selector (Radio: Product / Category)
   - Product dropdown (searchable, show title + price)
   - Category dropdown (show name)
   - Title input (optional)
   - Description textarea (optional)
   - Display Order number input
   - Active status toggle switch
   - Form validation with react-hook-form + zod

3. Form Validation:
   - imageId: required
   - linkType: required, enum ['product', 'category']
   - linkId: required
   - displayOrder: number, default 0
   - isActive: boolean, default true

4. UI Components:
   - BannerList - Main page component
   - BannerCard - Individual banner display
   - BannerForm - Create/Edit modal form
   - ImageUploader - Drag & drop image upload
   - BannerStats - Statistics cards

5. State Management:
   - Use React Query (@tanstack/react-query)
   - Optimistic updates
   - Auto refetch
   - Cache management

6. Error Handling:
   - Toast notifications (success/error)
   - Loading states
   - Form validation errors
   - Network error handling

7. Design:
   - Responsive (mobile, tablet, desktop)
   - Tailwind CSS styling
   - Smooth animations
   - Accessible (ARIA labels)

Generate all components with TypeScript, proper error handling, and complete functionality.
```

---

## 📋 Prompt 2: API Service Only

```
Create a TypeScript API service file for Banner Management:

FILE: services/bannerAPI.ts

Requirements:
- Use axios
- JWT Bearer token in headers
- Base URL: http://localhost:4100/api
- Proper TypeScript types
- Error handling

Methods needed:
1. uploadImage(file: File) → POST /file/medias
2. getBanners() → GET /tenant-admin/banners
3. createBanner(data) → POST /tenant-admin/banners
4. updateBanner(id, data) → PATCH /tenant-admin/banners/:id
5. deleteBanner(id) → DELETE /tenant-admin/banners/:id
6. toggleActive(id) → PATCH /tenant-admin/banners/:id/toggle-active
7. reorderBanner(id, order) → PATCH /tenant-admin/banners/:id/reorder
8. getProducts() → GET /tenant-admin/products
9. getCategories() → GET /tenant-admin/categories

Types:
- Banner: { _id, imageId, linkType, linkId, link, linkedProduct?, linkedCategory?, title?, description?, isActive, displayOrder }
- Product: { _id, title, price, categoryId }
- Category: { _id, name }

Include axios interceptors for auth and error handling.
```

---

## 📋 Prompt 3: React Query Hooks Only

```
Create React Query hooks for Banner Management:

FILE: hooks/useBanners.ts

Use @tanstack/react-query v5

Hooks:
1. useBanners() - Fetch all banners
   - Query key: ['banners']
   - Auto refetch on window focus
   - Stale time: 5 minutes

2. useCreateBanner() - Create mutation
   - Invalidate ['banners'] on success
   - Optimistic update
   - Toast notification

3. useUpdateBanner() - Update mutation
   - Invalidate ['banners'] on success
   - Optimistic update

4. useDeleteBanner() - Delete mutation
   - Invalidate ['banners'] on success
   - Optimistic update

5. useToggleBanner() - Toggle active mutation
   - Optimistic update
   - No confirmation

6. useProducts() - Fetch products
   - Query key: ['products']
   - Stale time: Infinity

7. useCategories() - Fetch categories
   - Query key: ['categories']
   - Stale time: Infinity

Include TypeScript types and error handling.
```

---

## 📋 Prompt 4: Banner Form Component Only

```
Create a BannerForm component for React:

FILE: components/banners/BannerForm.tsx

Props:
- banner?: Banner | null (for editing)
- onSuccess: () => void
- onCancel: () => void

Features:
1. Image Upload Section:
   - Drag & drop area (react-dropzone)
   - Image preview
   - Upload to POST /file/medias
   - Show progress bar
   - Max 60MB, images only

2. Link Type Radio Buttons:
   - Product / Category
   - Show different dropdown based on selection

3. Product Selector (if linkType = 'product'):
   - Searchable dropdown with react-select
   - Fetch from GET /tenant-admin/products
   - Show: "title - $price"
   - Display selected product card

4. Category Selector (if linkType = 'category'):
   - Simple dropdown
   - Fetch from GET /tenant-admin/categories
   - Show: name

5. Input Fields:
   - Title (text, optional)
   - Description (textarea, optional)
   - Display Order (number, default 0)
   - Active Status (toggle switch, default true)

6. Validation:
   - Use react-hook-form + zod
   - Schema:
     {
       imageId: string().min(1),
       linkType: enum(['product', 'category']),
       linkId: string().min(1),
       title: string().optional(),
       description: string().optional(),
       displayOrder: number().default(0),
       isActive: boolean().default(true)
     }

7. Submit:
   - POST /tenant-admin/banners (create)
   - PATCH /tenant-admin/banners/:id (edit)
   - Show loading state
   - Call onSuccess/onCancel

Use Tailwind CSS and Shadcn/ui. Include TypeScript.
```

---

## 📋 Prompt 5: Banner Card Component Only

```
Create a BannerCard component:

FILE: components/banners/BannerCard.tsx

Props:
- banner: Banner
- onEdit: (banner) => void
- onDelete: (id) => void
- onToggle: (id) => void

Layout:
┌──────────────────────────────────┐
│ ┌────┐  Title                    │
│ │IMG │  Link: Product - Name     │
│ │200 │  Price: $XXX              │
│ └────┘  Order: X  ✅ Active     │
│                                   │
│ [Edit] [Delete] [Toggle]         │
└──────────────────────────────────┘

Features:
- Show banner image (aspect-ratio: 16/9, max-w-md)
- Display title (if exists)
- Show link type badge (Product/Category)
- Display linked item:
  * Product: Show title + price
  * Category: Show name
- Show status badge:
  * Active: Green badge
  * Inactive: Gray badge
- Display order number
- Action buttons:
  * Edit - primary button
  * Delete - danger button with confirmation
  * Toggle - switch component
- Hover effects
- Smooth animations

Use Tailwind CSS + Shadcn/ui. Responsive design.
```

---

## 📋 Prompt 6: Image Uploader Component Only

```
Create an ImageUploader component:

FILE: components/banners/ImageUploader.tsx

Props:
- initialImage?: string (URL for editing)
- onUpload: (imageId: string) => void

Features:
1. Drag & Drop Zone:
   - Use react-dropzone
   - Accept: image/*
   - Max size: 60MB
   - Single file only

2. Upload Area Design:
   - Dashed border
   - Click or drag prompt
   - File type + size info
   - Hover state

3. Image Preview:
   - Show uploaded image
   - Aspect ratio: 16/9
   - Remove/Replace button

4. Upload Process:
   - Show progress bar
   - Upload to POST /file/medias (multipart/form-data)
   - Extract imageId from response
   - Call onUpload(imageId)

5. Error Handling:
   - File too large
   - Invalid file type
   - Upload failed
   - Show error message

Use Tailwind CSS. Include loading state and error UI.
```

---

## 📋 Prompt 7: Complete Page with Routing

```
Create complete Banner Management with routing:

STRUCTURE:
pages/
  admin/
    banners/
      index.tsx        - List page
      create.tsx       - Create page
      [id]/edit.tsx    - Edit page

ROUTES:
- /admin/banners - List all banners
- /admin/banners/create - Create new banner
- /admin/banners/:id/edit - Edit banner

LIST PAGE (/admin/banners):
- Header with "Create" button
- Statistics cards (Total, Active, Inactive)
- Grid of banner cards
- Each card: image, title, link info, status
- Actions: Edit (→ /banners/:id/edit), Delete, Toggle

CREATE PAGE (/admin/banners/create):
- Banner form component
- Cancel → back to list
- Submit → POST /api/tenant-admin/banners → back to list

EDIT PAGE (/admin/banners/:id/edit):
- Fetch banner by ID
- Pre-populate form
- Cancel → back to list
- Submit → PATCH /api/tenant-admin/banners/:id → back to list

Use Next.js 14 App Router or React Router v6.
Include TypeScript, Tailwind CSS, and proper error handling.
```

---

## 📋 Prompt 8: Minimal Admin Panel (No Libraries)

```
Create a simple Banner Management admin panel using only:
- React 18
- TypeScript
- Vanilla CSS (no Tailwind)
- Native fetch (no axios)
- No React Query

Components:
1. BannerList - Display all banners
2. BannerForm - Create/edit form
3. Basic upload input (no drag & drop)

Features:
- CRUD operations
- Image upload
- Product/Category selection
- Form validation
- Loading states
- Basic styling

Keep it simple and minimal. Use useState and useEffect only.
```

---

## 📋 Prompt 9: Store Settings & Profile Page

```
Create a Store Settings & Profile management page for the Admin Panel using React 18, TypeScript, Tailwind CSS, and Shadcn/ui.

BACKEND API:
Base URL: http://localhost:4100/api
Auth: JWT Bearer Token (requires owner settings)

Endpoints:
- GET /tenants/:tenantId - Retrieve current store details (use tenantId retrieved from logged-in user profile)
- PATCH /tenant-admin/settings - Update store settings (saves name, about, advantages, phone, and social media links)

STORE PROFILE FORM STRUCTURE & VALIDATION SCHEMA (zod):
```typescript
const advantageSchema = z.object({
  icon: z.string().uuid().or(z.string().regex(/^[0-9a-fA-F]{24}$/, 'Must be a valid ObjectId')).optional().or(z.literal('')), // Uploaded image ID referencing File
  title: z.string().min(1, 'Title is required'),
  text: z.string().min(1, 'Text description is required'),
});

const settingsSchema = z.object({
  name: z.string().min(1, 'Store name is required'),
  about: z.string().optional().or(z.literal('')),
  phone: z.string().optional().or(z.literal('')),
  instagram: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  telegram: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  facebook: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  tiktok: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  youtube: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  advantages: z.array(advantageSchema).default([]),
});
```

FEATURES & UI:
1. Store Information Card:
   - Input for Store Name (name)
   - Textarea for About/Description (about)
   - Input for Phone number (phone)
   
2. Social Links Section:
   - Inputs for Instagram, Telegram, Facebook, TikTok, and YouTube channels.
   - Proper URL validations.

3. Advantages/Benefits Manager:
   - Dynamic list where merchants can add/remove key selling points.
   - Each item has: Icon (Image upload zone that posts to `POST /file/medias` and returns the file ID), Title, and Description Text.
   - Each item shows an image preview of the uploaded icon.
   - Interactive UI to add a new advantage or delete an existing one.

4. Submit & Fetch Handling:
   - Fetch initial settings using tenantId.
   - Submit updates to PATCH /tenant-admin/settings.
   - Show loading indicators during fetching and saving.
   - Display success/error toast notifications.

Generate the complete settings page component.
```

---

## 🎯 Usage Examples

### For Claude/ChatGPT:
1. Copy **Prompt 1** for complete implementation
2. Paste in chat
3. Get full working code

### For Cursor/Windsurf:
1. Copy **Prompt 2-6** for specific components
2. Paste in AI chat
3. Generate individual components

### For Manual Development:
1. Use **ADMIN_PANEL_IMPLEMENTATION.md** as guide
2. Follow component structure
3. Implement step by step

---

## 🔧 Quick Setup Commands

```bash
# Install dependencies
npm install @tanstack/react-query axios react-hook-form @hookform/resolvers zod
npm install react-dropzone lucide-react

# Shadcn/ui components
npx shadcn-ui@latest init
npx shadcn-ui@latest add button input label select textarea switch dialog toast

# Start development
npm run dev
```

---

## 📱 Screenshots to Request

If using AI image generation tools:

1. **Banner List Page**
   - "Create an admin dashboard showing banner list with cards"

2. **Create Banner Form**
   - "Create a form with image upload, dropdown selectors, and input fields"

3. **Banner Card**
   - "Create a card component showing image, title, and action buttons"

---

## ✅ Checklist After Implementation

- [ ] API integration working
- [ ] Image upload functional
- [ ] Product/Category selection works
- [ ] Create banner successful
- [ ] Edit banner updates correctly
- [ ] Delete with confirmation
- [ ] Toggle active status works
- [ ] Store Settings & Profile page loads current settings correctly
- [ ] Store settings fields (about, phone, socials, youtube) update successfully
- [ ] Advantages items can be dynamically added, removed, and saved
- [ ] Form validation displays errors
- [ ] Loading states shown
- [ ] Toast notifications work
- [ ] Responsive on mobile
- [ ] No console errors
- [ ] TypeScript compiles
```
