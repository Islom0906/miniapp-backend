# 🎨 Banner Admin Panel - Complete Implementation Guide

## Quick Start Prompts for AI (Claude/ChatGPT)

### Prompt 1: Generate Banner Management Page (React + TypeScript)

```
Create a complete Banner Management admin panel using React 18, TypeScript, Tailwind CSS, and Shadcn/ui with the following requirements:

FEATURES:
1. Banner list with grid view
2. Create/Edit banner modal
3. Image upload with drag & drop (react-dropzone)
4. Product/Category selector with search
5. Drag & drop reordering (dnd-kit)
6. Toggle active/inactive status
7. Delete with confirmation
8. Form validation (react-hook-form + zod)
9. API integration (React Query)

API ENDPOINTS:
- GET /api/tenant-admin/banners - Get all banners
- POST /api/tenant-admin/banners - Create banner
- PATCH /api/tenant-admin/banners/:id - Update banner
- DELETE /api/tenant-admin/banners/:id - Delete banner
- PATCH /api/tenant-admin/banners/:id/toggle-active - Toggle status
- POST /api/file/medias - Upload image
- GET /api/tenant-admin/products - Get products
- GET /api/tenant-admin/categories - Get categories

TYPES:
```typescript
interface Banner {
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
```

FORM SCHEMA:
```typescript
const bannerSchema = z.object({
  imageId: z.string().min(1, 'Image required'),
  linkType: z.enum(['product', 'category']),
  linkId: z.string().min(1, 'Select product or category'),
  title: z.string().optional(),
  description: z.string().optional(),
  displayOrder: z.number().default(0),
  isActive: z.boolean().default(true),
});
```

REQUIREMENTS:
- Responsive design
- Loading states
- Error handling with toast
- Image preview
- Drag & drop reordering
- Search products/categories
- Confirmation modals
- TypeScript strict mode

Generate complete code with all components.
```

---

### Prompt 2: Generate Banner Form Component

```
Create a BannerForm component for React with the following:

FEATURES:
1. Image upload section:
   - Drag & drop area using react-dropzone
   - Image preview
   - Upload to POST /api/file/medias
   - Show upload progress
   - Max 60MB, image types only

2. Link Type Selection:
   - Radio buttons: Product / Category
   - Show different dropdowns based on selection

3. Product Selector (if linkType = 'product'):
   - Searchable dropdown
   - Fetch from GET /api/tenant-admin/products
   - Show: title, price
   - Display selected product info

4. Category Selector (if linkType = 'category'):
   - Dropdown
   - Fetch from GET /api/tenant-admin/categories
   - Show: name
   - Display selected category info

5. Optional Fields:
   - Title (text input)
   - Description (textarea)

6. Settings:
   - Display Order (number input)
   - Active Status (toggle switch)

7. Form Validation:
   - Use react-hook-form + zod
   - Show inline error messages
   - Disable submit if invalid

8. Submit:
   - POST /api/tenant-admin/banners (create)
   - PATCH /api/tenant-admin/banners/:id (edit)
   - Show loading state
   - Success/Error toast

Use Tailwind CSS and Shadcn/ui components. Include TypeScript types.
```

---

### Prompt 3: Generate Banner Card Component

```
Create a BannerCard component that displays:

LAYOUT:
┌──────────────────────────────────────┐
│ ┌────┐  Title: iPhone Sale    ↕ Drag│
│ │IMG │  Link: Product - iPhone 15    │
│ │200 │  Price: $1299                 │
│ └────┘  Order: 1  ✅ Active         │
│                                       │
│ [Preview] [Edit] [Delete] [Toggle]  │
└──────────────────────────────────────┘

FEATURES:
- Show banner image (200x150px)
- Display title, link type, linked item
- Show status badge (Active/Inactive)
- Display order number
- Action buttons:
  * Preview - Open image in modal
  * Edit - Open edit form
  * Delete - Confirm then delete
  * Toggle - Switch active/inactive
- Drag handle for reordering
- Hover effects
- Responsive design

PROPS:
```typescript
interface BannerCardProps {
  banner: Banner;
  onEdit: (banner: Banner) => void;
  onDelete: (id: string) => void;
  onToggle: (id: string) => void;
  onPreview: (imageUrl: string) => void;
}
```

Use Tailwind CSS, include smooth animations.
```

---

### Prompt 4: Generate API Service Layer

```
Create a TypeScript API service for banner management:

FILE: services/bannerAPI.ts

REQUIREMENTS:
1. Axios instance with JWT auth interceptor
2. Error handling and response typing
3. All CRUD operations:
   - uploadImage(file: File): Promise<FileUploadResponse>
   - getBanners(): Promise<Banner[]>
   - createBanner(data: CreateBannerDTO): Promise<Banner>
   - updateBanner(id: string, data: UpdateBannerDTO): Promise<Banner>
   - deleteBanner(id: string): Promise<void>
   - toggleActive(id: string): Promise<Banner>
   - reorderBanner(id: string, order: number): Promise<Banner>
   - getProducts(): Promise<Product[]>
   - getCategories(): Promise<Category[]>

TYPES:
```typescript
interface FileUploadResponse {
  _id: string;
  url: string;
  name: string;
  storedName: string;
}

interface CreateBannerDTO {
  imageId: string;
  linkType: 'product' | 'category';
  linkId: string;
  title?: string;
  description?: string;
  displayOrder?: number;
  isActive?: boolean;
}
```

Include error handling, loading states, and JSDoc comments.
```

---

### Prompt 5: Generate React Query Hooks

```
Create custom React Query hooks for banner management:

FILE: hooks/useBanners.ts

HOOKS NEEDED:
1. useBanners() - Fetch all banners
   - Auto refetch on window focus
   - Cache for 5 minutes
   - Return: { data, isLoading, error, refetch }

2. useCreateBanner() - Create banner mutation
   - Optimistic update
   - Invalidate cache on success
   - Show toast notification
   - Return: { mutate, isLoading, error }

3. useUpdateBanner() - Update banner mutation
   - Optimistic update
   - Invalidate cache on success
   - Return: { mutate, isLoading, error }

4. useDeleteBanner() - Delete banner mutation
   - Optimistic update
   - Show confirmation
   - Return: { mutate, isLoading, error }

5. useToggleBanner() - Toggle active mutation
   - Optimistic update
   - No confirmation needed
   - Return: { mutate, isLoading }

6. useReorderBanners() - Reorder mutation
   - Optimistic update
   - Debounced API call
   - Return: { mutate, isLoading }

7. useProducts() - Fetch products
   - Cache indefinitely
   - Return: { data, isLoading }

8. useCategories() - Fetch categories
   - Cache indefinitely
   - Return: { data, isLoading }

Use @tanstack/react-query v5. Include TypeScript types and error handling.
```

---

## Complete Code Examples

### Example 1: Main Banner Management Page

```typescript
// pages/admin/banners/index.tsx
import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useBanners, useDeleteBanner, useToggleBanner } from '@/hooks/useBanners';
import BannerCard from '@/components/banners/BannerCard';
import BannerForm from '@/components/banners/BannerForm';
import BannerStats from '@/components/banners/BannerStats';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { useToast } from '@/components/ui/use-toast';
import type { Banner } from '@/types/banner';

export default function BannersPage() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);

  const { data: banners, isLoading } = useBanners();
  const deleteBanner = useDeleteBanner();
  const toggleBanner = useToggleBanner();
  const { toast } = useToast();

  const handleCreate = () => {
    setEditingBanner(null);
    setIsFormOpen(true);
  };

  const handleEdit = (banner: Banner) => {
    setEditingBanner(banner);
    setIsFormOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this banner?')) return;

    try {
      await deleteBanner.mutateAsync(id);
      toast({
        title: 'Success',
        description: 'Banner deleted successfully',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete banner',
        variant: 'destructive',
      });
    }
  };

  const handleToggle = async (id: string) => {
    try {
      await toggleBanner.mutateAsync(id);
      toast({
        title: 'Success',
        description: 'Banner status updated',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update status',
        variant: 'destructive',
      });
    }
  };

  if (isLoading) {
    return <div className="flex items-center justify-center h-screen">Loading...</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Banner Management</h1>
        <Button onClick={handleCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Create Banner
        </Button>
      </div>

      {/* Statistics */}
      <BannerStats banners={banners || []} />

      {/* Banners Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
        {banners?.map((banner) => (
          <BannerCard
            key={banner._id}
            banner={banner}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onToggle={handleToggle}
          />
        ))}
      </div>

      {/* Empty State */}
      {banners?.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500 mb-4">No banners yet</p>
          <Button onClick={handleCreate}>Create Your First Banner</Button>
        </div>
      )}

      {/* Create/Edit Modal */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-2xl">
          <BannerForm
            banner={editingBanner}
            onSuccess={() => setIsFormOpen(false)}
            onCancel={() => setIsFormOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
```

### Example 2: Banner Form Component

```typescript
// components/banners/BannerForm.tsx
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';
import { useCreateBanner, useUpdateBanner } from '@/hooks/useBanners';
import { useProducts, useCategories } from '@/hooks/useData';
import ImageUploader from './ImageUploader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import type { Banner } from '@/types/banner';

const bannerSchema = z.object({
  imageId: z.string().min(1, 'Image is required'),
  linkType: z.enum(['product', 'category']),
  linkId: z.string().min(1, 'Please select a destination'),
  title: z.string().optional(),
  description: z.string().optional(),
  displayOrder: z.number().min(0).default(0),
  isActive: z.boolean().default(true),
});

type BannerFormData = z.infer<typeof bannerSchema>;

interface BannerFormProps {
  banner?: Banner | null;
  onSuccess: () => void;
  onCancel: () => void;
}

export default function BannerForm({ banner, onSuccess, onCancel }: BannerFormProps) {
  const [uploadedImageId, setUploadedImageId] = useState(banner?.imageId._id || '');

  const { data: products } = useProducts();
  const { data: categories } = useCategories();
  const createBanner = useCreateBanner();
  const updateBanner = useUpdateBanner();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<BannerFormData>({
    resolver: zodResolver(bannerSchema),
    defaultValues: {
      imageId: banner?.imageId._id || '',
      linkType: banner?.linkType || 'product',
      linkId: banner?.linkId || '',
      title: banner?.title || '',
      description: banner?.description || '',
      displayOrder: banner?.displayOrder || 0,
      isActive: banner?.isActive ?? true,
    },
  });

  const linkType = watch('linkType');
  const linkId = watch('linkId');

  const onSubmit = async (data: BannerFormData) => {
    try {
      if (banner) {
        await updateBanner.mutateAsync({ id: banner._id, data });
      } else {
        await createBanner.mutateAsync(data);
      }
      onSuccess();
    } catch (error) {
      console.error('Failed to save banner:', error);
    }
  };

  const handleImageUpload = (imageId: string) => {
    setUploadedImageId(imageId);
    setValue('imageId', imageId);
  };

  // Get selected item details
  const selectedProduct = products?.find(p => p._id === linkId);
  const selectedCategory = categories?.find(c => c._id === linkId);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <h2 className="text-2xl font-bold">
        {banner ? 'Edit Banner' : 'Create New Banner'}
      </h2>

      {/* Image Upload */}
      <div>
        <Label>Banner Image *</Label>
        <ImageUploader
          initialImage={banner?.imageId.url}
          onUpload={handleImageUpload}
        />
        {errors.imageId && (
          <p className="text-red-500 text-sm mt-1">{errors.imageId.message}</p>
        )}
      </div>

      {/* Link Type Selection */}
      <div>
        <Label>Link Destination *</Label>
        <RadioGroup
          value={linkType}
          onValueChange={(value: 'product' | 'category') => {
            setValue('linkType', value);
            setValue('linkId', ''); // Reset selection
          }}
          className="flex gap-4 mt-2"
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="product" id="product" />
            <Label htmlFor="product">Product</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="category" id="category" />
            <Label htmlFor="category">Category</Label>
          </div>
        </RadioGroup>
      </div>

      {/* Product/Category Selector */}
      <div>
        <Label>
          {linkType === 'product' ? 'Select Product *' : 'Select Category *'}
        </Label>
        <Select
          value={linkId}
          onValueChange={(value) => setValue('linkId', value)}
        >
          <SelectTrigger>
            <SelectValue placeholder={`Choose ${linkType}...`} />
          </SelectTrigger>
          <SelectContent>
            {linkType === 'product'
              ? products?.map((product) => (
                  <SelectItem key={product._id} value={product._id}>
                    {product.title} - ${product.price}
                  </SelectItem>
                ))
              : categories?.map((category) => (
                  <SelectItem key={category._id} value={category._id}>
                    {category.name}
                  </SelectItem>
                ))}
          </SelectContent>
        </Select>
        {errors.linkId && (
          <p className="text-red-500 text-sm mt-1">{errors.linkId.message}</p>
        )}

        {/* Selected Item Preview */}
        {selectedProduct && (
          <div className="mt-2 p-3 bg-blue-50 rounded-md">
            <p className="text-sm font-medium">{selectedProduct.title}</p>
            <p className="text-sm text-gray-600">Price: ${selectedProduct.price}</p>
          </div>
        )}
        {selectedCategory && (
          <div className="mt-2 p-3 bg-green-50 rounded-md">
            <p className="text-sm font-medium">Category: {selectedCategory.name}</p>
          </div>
        )}
      </div>

      {/* Title */}
      <div>
        <Label htmlFor="title">Title (Optional)</Label>
        <Input
          id="title"
          {...register('title')}
          placeholder="e.g., Summer Sale - 50% Off"
        />
      </div>

      {/* Description */}
      <div>
        <Label htmlFor="description">Description (Optional)</Label>
        <Textarea
          id="description"
          {...register('description')}
          placeholder="Brief description..."
          rows={3}
        />
      </div>

      {/* Display Order */}
      <div>
        <Label htmlFor="displayOrder">Display Order</Label>
        <Input
          id="displayOrder"
          type="number"
          {...register('displayOrder', { valueAsNumber: true })}
        />
        <p className="text-sm text-gray-500 mt-1">
          Lower numbers appear first
        </p>
      </div>

      {/* Active Status */}
      <div className="flex items-center justify-between">
        <div>
          <Label>Active Status</Label>
          <p className="text-sm text-gray-500">
            Show this banner to customers
          </p>
        </div>
        <Switch
          checked={watch('isActive')}
          onCheckedChange={(checked) => setValue('isActive', checked)}
        />
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : banner ? 'Update Banner' : 'Create Banner'}
        </Button>
      </div>
    </form>
  );
}
```

---

## Testing Checklist

```markdown
## Banner Admin Panel Testing Checklist

### Image Upload
- [ ] Upload image via drag & drop
- [ ] Upload image via click
- [ ] Validate file size (max 60MB)
- [ ] Validate file type (images only)
- [ ] Show upload progress
- [ ] Display image preview
- [ ] Replace existing image

### Product Selection
- [ ] Switch to product mode
- [ ] Search products
- [ ] Select product from dropdown
- [ ] Show product details (name, price)
- [ ] Validate selection required

### Category Selection
- [ ] Switch to category mode
- [ ] Select category from dropdown
- [ ] Show category name
- [ ] Validate selection required

### Form Validation
- [ ] Image required error
- [ ] Link type required error
- [ ] Link ID required error
- [ ] Display inline errors
- [ ] Prevent submit if invalid

### Create Banner
- [ ] Fill all required fields
- [ ] Submit form
- [ ] Show loading state
- [ ] Display success toast
- [ ] Refresh banner list
- [ ] Close modal

### Edit Banner
- [ ] Open edit form
- [ ] Pre-populate all fields
- [ ] Change image
- [ ] Change link destination
- [ ] Update and save
- [ ] Verify changes reflected

### Delete Banner
- [ ] Click delete button
- [ ] Show confirmation dialog
- [ ] Cancel deletion
- [ ] Confirm deletion
- [ ] Verify banner removed
- [ ] Show success toast

### Toggle Active
- [ ] Click toggle button
- [ ] Verify status changed
- [ ] No confirmation needed
- [ ] Update badge color

### Reorder Banners
- [ ] Drag banner to new position
- [ ] Drop banner
- [ ] Verify order updated
- [ ] Save to backend

### Responsive Design
- [ ] Test on mobile (320px)
- [ ] Test on tablet (768px)
- [ ] Test on desktop (1920px)
- [ ] Verify layout adapts

### Error Handling
- [ ] Network error handling
- [ ] Invalid data error
- [ ] Unauthorized error
- [ ] Display error messages
- [ ] Retry failed requests

### Performance
- [ ] Fast initial load
- [ ] Smooth animations
- [ ] No layout shifts
- [ ] Efficient re-renders
```

---

## Deployment Guide

```markdown
## Banner Admin Panel Deployment

### Environment Variables
```env
NEXT_PUBLIC_API_URL=http://localhost:4100/api
NEXT_PUBLIC_JWT_TOKEN=your-jwt-token
```

### Build
```bash
npm run build
```

### Deploy to Vercel
```bash
vercel --prod
```

### Deploy to Netlify
```bash
netlify deploy --prod
```

### Docker
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```
```

