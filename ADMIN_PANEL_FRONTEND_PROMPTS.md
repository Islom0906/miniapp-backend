# Admin Panel Frontend - AI Prompt Guide

## 🎯 To'liq Admin Panel yaratish uchun promptlar

### Prompt #1: Project Setup

```
Menga super admin panel uchun React + TypeScript + Vite proyekt yaratib ber.

Requirements:
- React 18
- TypeScript
- Vite (build tool)
- Tailwind CSS (styling)
- React Router v6 (routing)
- Axios (API requests)
- Recharts (charts)
- React Query / TanStack Query (data fetching)
- Zustand (state management)
- React Hot Toast (notifications)

File structure:
/src
  /components
    /ui (reusable components)
    /dashboard
    /tenants
  /pages
    /Dashboard
    /TenantDetail
  /services
    /api.ts
  /hooks
  /types
  /utils

Environment variables setup:
- VITE_API_BASE_URL
- VITE_TOKEN_KEY

Initial setup:
1. Create project
2. Install dependencies
3. Configure Tailwind
4. Setup axios interceptor for auth
5. Create basic routing structure
```

---

### Prompt #2: API Service Layer

```
Menga API service layer yaratib ber (TypeScript).

File: src/services/api.ts

Requirements:
1. Axios instance with base URL from env
2. Request interceptor for adding auth token
3. Response interceptor for handling errors
4. API methods:
   - getTenantCards() -> returns { platformStats, tenants }
   - getTenantDashboard(id, from?, to?) -> returns { tenant, dashboard }
   - Other CRUD methods if needed

Types (src/types/index.ts):
```typescript
export interface PlatformStats {
  totalTenants: number;
  activeTenants: number;
  pausedTenants: number;
  expiredTenants: number;
  totalRevenue: number;
  totalOrders: number;
  totalClients: number;
}

export interface TenantStats {
  totalRevenue: number;
  totalOrders: number;
  totalClients: number;
  pendingOrders: number;
}

export interface TenantCard {
  id: string;
  name: string;
  ownerName: string;
  botUsername: string;
  subscriptionStatus: 'ACTIVE' | 'PAUSED' | 'EXPIRED';
  createdAt: string;
  stats: TenantStats;
}

export interface TenantCardsResponse {
  platformStats: PlatformStats;
  tenants: TenantCard[];
}

export interface DashboardData {
  kpis: {
    totalRevenue: number;
    totalOrders: number;
    averageOrderValue: number;
    totalClients: number;
    pendingOrdersCount: number;
  };
  revenueTrend: Array<{
    date: string;
    revenue: number;
    ordersCount: number;
  }>;
  statusDistribution: Array<{
    status: string;
    count: number;
  }>;
  topProducts: Array<{
    _id: string;
    title: string;
    totalSold: number;
    revenue: number;
  }>;
  topClients: Array<{
    _id: string;
    fullName: string;
    phone: string;
    ordersCount: number;
    totalSpent: number;
  }>;
}

export interface TenantDashboardResponse {
  tenant: {
    id: string;
    name: string;
    ownerName: string;
    botUsername: string;
    subscriptionStatus: string;
    createdAt: string;
  };
  dashboard: DashboardData;
}
```

Error handling:
- Show toast notifications for errors
- Handle 401 (redirect to login)
- Handle network errors
```

---

### Prompt #3: Platform Stats Cards Component

```
Menga platform statistics cards komponenti yaratib ber.

File: src/components/dashboard/PlatformStatsCards.tsx

Props:
```typescript
interface PlatformStatsCardsProps {
  stats: PlatformStats;
  isLoading?: boolean;
}
```

Requirements:
1. 4 ta card (grid layout, responsive: 1 col mobile, 2 cols tablet, 4 cols desktop)
2. Cards:
   - Jami Tenantlar (icon: Users, color: blue)
   - Faol Tenantlar (icon: CheckCircle, color: green)
   - To'xtatilgan (icon: PauseCircle, color: yellow)
   - Muddati tugagan (icon: XCircle, color: red)

3. Har bir card:
   - Icon (top-left)
   - Raqam (katta, bold)
   - Label (kichik, gray)
   - Foiz nisbati agar kerak bo'lsa

4. Qo'shimcha cards (pastda, 3 col grid):
   - Umumiy daromad (formatted: 15,500,000 so'm)
   - Umumiy buyurtmalar
   - Umumiy mijozlar

5. Loading skeleton state
6. Tailwind CSS styling
7. Icons: lucide-react

Design: Modern, clean, with subtle shadows and hover effects
```

---

### Prompt #4: Tenant Card Component

```
Menga tenant card komponenti yaratib ber.

File: src/components/tenants/TenantCard.tsx

Props:
```typescript
interface TenantCardProps {
  tenant: TenantCard;
  rank?: number;  // 1, 2, 3, ... (top performers uchun)
  onClick: (id: string) => void;
}
```

Requirements:
1. Card layout:
   - Header: rank badge (1-3 uchun 🏆🥈🥉) + tenant name + bot username
   - Owner name
   - Subscription status badge (colored)
   - Stats grid (2x2):
     - Daromad (formatted)
     - Buyurtmalar
     - Mijozlar
     - Pending orders (badge)
   - Footer: "Batafsil ko'rish" button

2. Status badges:
   - ACTIVE: green background, "Faol" text
   - PAUSED: yellow background, "To'xtatilgan" text
   - EXPIRED: red background, "Muddati tugagan" text

3. Hover effect: slight scale up + shadow
4. Click handler: onClick(tenant.id)
5. Responsive design
6. Tailwind CSS

Design: Card with border, rounded corners, padding, clean layout
```

---

### Prompt #5: Tenant Cards Grid Page

```
Menga tenants dashboard page yaratib ber.

File: src/pages/Dashboard/TenantsDashboard.tsx

Requirements:
1. Page structure:
   - Header: "Super Admin Dashboard"
   - Platform stats cards (yuqorida)
   - Section title: "Top Performerlar"
   - Tenants grid (3 cols desktop, 2 cols tablet, 1 col mobile)

2. Data fetching:
   - Use React Query to fetch data
   - Loading state: skeleton cards
   - Error state: error message + retry button
   - Empty state: "Tenantlar yo'q" message

3. Click handler:
   - When tenant card clicked, navigate to /tenants/:id/dashboard
   - Use React Router navigate

4. Auto-refresh every 5 minutes (optional)

5. Page layout: max-width container, padding, spacing between sections

Technology: React + TypeScript + React Query + React Router + Tailwind
```

---

### Prompt #6: KPI Cards Component

```
Menga dashboard KPI cards komponenti yaratib ber.

File: src/components/dashboard/KPICards.tsx

Props:
```typescript
interface KPICardsProps {
  kpis: {
    totalRevenue: number;
    totalOrders: number;
    averageOrderValue: number;
    totalClients: number;
    pendingOrdersCount: number;
  };
}
```

Requirements:
1. 4 ta card (grid, responsive)
2. Cards:
   - Daromad (icon: DollarSign, formatted with "so'm")
   - Buyurtmalar (icon: ShoppingCart)
   - O'rtacha (icon: TrendingUp, formatted)
   - Mijozlar (icon: Users)

3. Pending orders badge (top-right corner of "Buyurtmalar" card)

4. Card design:
   - Icon in colored circle (top)
   - Value (large, bold)
   - Label (small, gray)
   - Background gradient

5. Tailwind CSS, lucide-react icons
```

---

### Prompt #7: Revenue Trend Chart

```
Menga revenue trend chart komponenti yaratib ber.

File: src/components/dashboard/RevenueTrendChart.tsx

Props:
```typescript
interface RevenueTrendChartProps {
  data: Array<{
    date: string;
    revenue: number;
    ordersCount: number;
  }>;
}
```

Requirements:
1. Line chart using Recharts
2. X-axis: dates (formatted: "Jan 15")
3. Y-axis: revenue (formatted: "15K", "20K", etc.)
4. Two lines:
   - Revenue (blue line, thick)
   - Orders count (green line, dashed, secondary y-axis)

5. Tooltip:
   - Date
   - Revenue (formatted with "so'm")
   - Orders count

6. Responsive: full width
7. Chart container: white background, rounded, shadow, padding
8. Title: "Daromad Trendi"

Technology: Recharts + Tailwind CSS
```

---

### Prompt #8: Order Status Pie Chart

```
Menga order status distribution pie chart yaratib ber.

File: src/components/dashboard/OrderStatusChart.tsx

Props:
```typescript
interface OrderStatusChartProps {
  data: Array<{
    status: string;
    count: number;
  }>;
}
```

Requirements:
1. Pie chart using Recharts
2. Status translations:
   - NEW → "Yangi"
   - CONFIRMED → "Tasdiqlangan"
   - SHIPPING → "Yetkazilmoqda"
   - DELIVERED → "Yetkazildi"
   - CANCELLED → "Bekor qilindi"

3. Colors:
   - NEW: gray
   - CONFIRMED: blue
   - SHIPPING: yellow
   - DELIVERED: green
   - CANCELLED: red

4. Legend: bottom
5. Tooltip: status name + count
6. Chart container: white background, rounded, shadow, padding
7. Title: "Buyurtmalar Holati"
8. Responsive

Technology: Recharts + Tailwind CSS
```

---

### Prompt #9: Top Products Table

```
Menga top products table komponenti yaratib ber.

File: src/components/dashboard/TopProductsTable.tsx

Props:
```typescript
interface TopProductsTableProps {
  products: Array<{
    _id: string;
    title: string;
    totalSold: number;
    revenue: number;
  }>;
}
```

Requirements:
1. Table columns:
   - # (rank: 1, 2, 3, ...)
   - Mahsulot nomi
   - Sotilgan miqdor
   - Daromad (formatted)

2. Top 3 rows: highlighted background (gold, silver, bronze)
3. Hover effect on rows
4. Empty state: "Ma'lumot yo'q"
5. Table container: white background, rounded, shadow, border
6. Title: "Top Mahsulotlar"
7. Responsive: horizontal scroll on mobile

Technology: Tailwind CSS
```

---

### Prompt #10: Top Clients Table

```
Menga top clients table komponenti yaratib ber.

File: src/components/dashboard/TopClientsTable.tsx

Props:
```typescript
interface TopClientsTableProps {
  clients: Array<{
    _id: string;
    fullName: string;
    phone: string;
    ordersCount: number;
    totalSpent: number;
  }>;
}
```

Requirements:
1. Table columns:
   - # (rank)
   - Mijoz ismi
   - Telefon
   - Buyurtmalar soni
   - Jami sarflagan (formatted)

2. Top 3 rows: highlighted
3. Phone formatting: +998 (90) 123-45-67
4. Hover effect
5. Empty state
6. Table container: styled
7. Title: "Top Mijozlar"
8. Responsive

Technology: Tailwind CSS
```

---

### Prompt #11: Tenant Detail Dashboard Page

```
Menga tenant detail dashboard page yaratib ber.

File: src/pages/Dashboard/TenantDetail.tsx

Requirements:
1. Get tenantId from URL params (React Router)
2. Header:
   - Back button (← Orqaga)
   - Tenant name + bot username
   - Status badge
   - Date range pickers (from, to)

3. Sections (vertical stack):
   - KPI Cards (use KPICards component)
   - Revenue Trend Chart (use RevenueTrendChart)
   - Two columns grid:
     - Order Status Chart (left)
     - Top Products Table (right)
   - Top Clients Table (full width)

4. Data fetching:
   - React Query
   - Pass from/to dates as query params
   - Refetch when dates change

5. Loading skeleton
6. Error handling
7. Responsive layout

Technology: React + TypeScript + React Query + React Router + Tailwind
```

---

### Prompt #12: Date Range Picker Component

```
Menga date range picker komponenti yaratib ber.

File: src/components/ui/DateRangePicker.tsx

Props:
```typescript
interface DateRangePickerProps {
  from: string;  // YYYY-MM-DD
  to: string;    // YYYY-MM-DD
  onFromChange: (date: string) => void;
  onToChange: (date: string) => void;
}
```

Requirements:
1. Two date inputs (from, to)
2. Labels: "Boshlanish sanasi", "Tugash sanasi"
3. Default: last 30 days
4. Max date: today
5. Validation: from <= to
6. Quick select buttons:
   - "Oxirgi 7 kun"
   - "Oxirgi 30 kun"
   - "Oxirgi 90 kun"

7. Tailwind CSS styling
8. Responsive

Technology: React + TypeScript + Tailwind CSS
```

---

### Prompt #13: Loading Skeleton

```
Menga reusable skeleton loader komponenti yaratib ber.

File: src/components/ui/Skeleton.tsx

Variants:
1. CardSkeleton - for stat cards
2. TableSkeleton - for tables
3. ChartSkeleton - for charts

Requirements:
1. Animated shimmer effect
2. Tailwind CSS
3. Reusable base Skeleton component
4. Composed skeletons for complex layouts

Example usage:
```typescript
<CardSkeleton count={4} />
<TableSkeleton rows={5} cols={4} />
<ChartSkeleton />
```

Technology: React + TypeScript + Tailwind CSS
```

---

### Prompt #14: Error Boundary & Error State

```
Menga error handling components yaratib ber.

Files:
1. src/components/ui/ErrorBoundary.tsx - React error boundary
2. src/components/ui/ErrorState.tsx - Error display component

ErrorState Props:
```typescript
interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
}
```

Requirements:
1. ErrorBoundary: catch React errors, show fallback UI
2. ErrorState:
   - Error icon (red)
   - Error message (default: "Xatolik yuz berdi")
   - Retry button (if onRetry provided)
   - Tailwind CSS styling

3. Usage:
```typescript
<ErrorBoundary>
  <App />
</ErrorBoundary>

{error && <ErrorState message={error.message} onRetry={refetch} />}
```

Technology: React + TypeScript + Tailwind CSS
```

---

### Prompt #15: Authentication & Routing

```
Menga authentication va protected routes yaratib ber.

Files:
1. src/components/ProtectedRoute.tsx
2. src/pages/Login.tsx
3. src/hooks/useAuth.ts
4. src/utils/auth.ts

Requirements:

1. auth.ts:
   - saveToken(token: string)
   - getToken()
   - removeToken()
   - isAuthenticated()

2. useAuth hook:
   - login(email, password)
   - logout()
   - user state

3. ProtectedRoute:
   - Check authentication
   - Redirect to /login if not authenticated

4. Login page:
   - Email + password form
   - Submit handler
   - Error handling
   - Redirect to dashboard after login

5. Router setup:
```typescript
<BrowserRouter>
  <Routes>
    <Route path="/login" element={<Login />} />
    <Route element={<ProtectedRoute />}>
      <Route path="/" element={<TenantsDashboard />} />
      <Route path="/tenants/:id/dashboard" element={<TenantDetail />} />
    </Route>
  </Routes>
</BrowserRouter>
```

Technology: React Router v6 + Zustand + TypeScript
```

---

## 🚀 Implementation Order

1. ✅ Setup project (Prompt #1)
2. ✅ Create API service & types (Prompt #2)
3. ✅ Create UI components: Skeleton, ErrorState (Prompts #13, #14)
4. ✅ Create Platform Stats Cards (Prompt #3)
5. ✅ Create Tenant Card (Prompt #4)
6. ✅ Create Dashboard page (Prompt #5)
7. ✅ Create KPI Cards (Prompt #6)
8. ✅ Create Charts (Prompts #7, #8)
9. ✅ Create Tables (Prompts #9, #10)
10. ✅ Create Date Picker (Prompt #12)
11. ✅ Create Tenant Detail page (Prompt #11)
12. ✅ Setup auth & routing (Prompt #15)
13. ✅ Test & polish

---

## 💡 Qo'shimcha Tavsiyalar

### Performance Optimization
- Use React.memo for expensive components
- Use React Query caching (staleTime, cacheTime)
- Lazy load pages with React.lazy()
- Debounce date picker changes

### Accessibility
- Add ARIA labels
- Keyboard navigation
- Focus management
- Screen reader support

### Mobile Optimization
- Touch-friendly buttons (min 44px)
- Swipe gestures for tables
- Bottom navigation on mobile
- Responsive charts

### Testing
- Unit tests with Vitest
- Component tests with React Testing Library
- E2E tests with Playwright (optional)

---

**Har bir promptni ketma-ket AI'ga bering va to'liq admin panel tayyor bo'ladi! 🚀**
