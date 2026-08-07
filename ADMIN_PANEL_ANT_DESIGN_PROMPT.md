# Super Admin Panel - Ant Design Implementation Prompt

## 🎯 To'liq Prompt (AI ga bering)

```
Menga Super Admin Analytics Dashboard yaratib ber. Loyiha React + Vite + TypeScript + Ant Design + Recharts da ishlaydi.

## BACKEND API

Base URL: http://localhost:3000

### Endpoint 1: GET /super-admin/tenants/cards
Authorization: Bearer token kerak

Response:
{
  "platformStats": {
    "totalTenants": 25,
    "activeTenants": 20,
    "pausedTenants": 3,
    "expiredTenants": 2,
    "totalRevenue": 15500000,
    "totalOrders": 1250,
    "totalClients": 3400
  },
  "tenants": [
    {
      "id": "60d5ec49f1b2c72b8c8e4f1a",
      "name": "Meva-cheva do'koni",
      "ownerName": "Ahmadjon Karimov",
      "botUsername": "@mevacheva_bot",
      "subscriptionStatus": "ACTIVE",
      "createdAt": "2025-01-15T10:30:00Z",
      "stats": {
        "totalRevenue": 2500000,
        "totalOrders": 150,
        "totalClients": 340,
        "pendingOrders": 5
      }
    }
  ]
}

### Endpoint 2: GET /super-admin/tenants/:id/dashboard?from=YYYY-MM-DD&to=YYYY-MM-DD
Authorization: Bearer token kerak

Response:
{
  "tenant": {
    "id": "60d5ec49f1b2c72b8c8e4f1a",
    "name": "Meva-cheva do'koni",
    "ownerName": "Ahmadjon Karimov",
    "botUsername": "@mevacheva_bot",
    "subscriptionStatus": "ACTIVE",
    "createdAt": "2025-01-15T10:30:00Z"
  },
  "dashboard": {
    "kpis": {
      "totalRevenue": 2500000,
      "totalOrders": 150,
      "averageOrderValue": 16666.67,
      "totalClients": 340,
      "pendingOrdersCount": 5
    },
    "revenueTrend": [
      { "date": "2025-07-01", "revenue": 85000, "ordersCount": 5 },
      { "date": "2025-07-02", "revenue": 120000, "ordersCount": 7 }
    ],
    "statusDistribution": [
      { "status": "NEW", "count": 5 },
      { "status": "CONFIRMED", "count": 80 },
      { "status": "SHIPPING", "count": 35 },
      { "status": "DELIVERED", "count": 25 },
      { "status": "CANCELLED", "count": 5 }
    ],
    "topProducts": [
      {
        "_id": "60d5ec49f1b2c72b8c8e4f2a",
        "title": "Olma (kg)",
        "totalSold": 450,
        "revenue": 675000
      }
    ],
    "topClients": [
      {
        "_id": "60d5ec49f1b2c72b8c8e4f3a",
        "fullName": "Sardor Mahmudov",
        "phone": "+998901234567",
        "ordersCount": 15,
        "totalSpent": 450000
      }
    ]
  }
}

## YARATISH KERAK BO'LGAN SAHIFALAR

### 1. Tenants Dashboard Page (/admin/tenants)

Layout:
┌─────────────────────────────────────────────────────────┐
│ Super Admin Dashboard                                   │
├─────────────────────────────────────────────────────────┤
│ Platform Statistikasi (4 ta Statistic card - Row)      │
│ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐  │
│ │  Jami    │ │  Faol    │ │To'xtatil │ │ Muddati  │  │
│ │    25    │ │    20    │ │    3     │ │ tugagan  │  │
│ │ Tenantlar│ │ Tenantlar│ │ Tenantlar│ │    2     │  │
│ └──────────┘ └──────────┘ └──────────┘ └──────────┘  │
│                                                         │
│ Qo'shimcha Statistika (3 ta card)                      │
│ ┌────────────────┐ ┌────────────────┐ ┌──────────────┐│
│ │ Umumiy Daromad │ │ Umumiy         │ │ Umumiy       ││
│ │ 15,500,000 so'm│ │ Buyurtmalar    │ │ Mijozlar     ││
│ │                │ │ 1,250          │ │ 3,400        ││
│ └────────────────┘ └────────────────┘ └──────────────┘│
│                                                         │
│ Top Performerlar (Card List)                           │
│ ┌───────────────────────────────────────────────────┐ │
│ │ 🏆 Meva-cheva do'koni      @mevacheva_bot       │ │
│ │    Ahmadjon Karimov                              │ │
│ │    Daromad: 2,500,000 | Buyurtmalar: 150         │ │
│ │    Mijozlar: 340 | Kutilmoqda: 5                 │ │
│ │    Status: [ACTIVE Badge - yashil]               │ │
│ │    [Batafsil ko'rish →]                          │ │
│ └───────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────┘

Components (Ant Design):
- Layout, Row, Col
- Card
- Statistic
- Badge (status uchun)
- Button
- List yoki custom cards
- Space
- Typography (Title, Text)
- Spin (loading uchun)

Features:
1. Platform stats yuqorida (Row with 4 Statistic cards)
2. Umumiy statistika (Row with 3 cards)
3. Tenant cards list (revenue bo'yicha tartiblangan)
4. Status badges:
   - ACTIVE: green (success)
   - PAUSED: orange (warning)
   - EXPIRED: red (error)
5. Har bir tenant card bosilsa -> navigate to tenant detail page
6. Loading state (Spin)
7. Raqamlarni format qilish:
   - Daromad: 2,500,000 so'm (formatNumber helper)
   - Mijozlar: 340 (comma separator)

### 2. Tenant Detail Page (/admin/tenants/:id)

Layout:
┌─────────────────────────────────────────────────────────┐
│ [← Orqaga] Meva-cheva do'koni Dashboard                │
│ @mevacheva_bot | Ahmadjon Karimov | [ACTIVE Badge]     │
├─────────────────────────────────────────────────────────┤
│ Sana oralig'i: [DatePicker] dan [DatePicker] gacha     │
├─────────────────────────────────────────────────────────┤
│ KPI Cards (Row - 4 columns)                            │
│ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐  │
│ │ Daromad  │ │Buyurtmalar│ │ O'rtacha │ │ Mijozlar │  │
│ │2,500,000 │ │   150    │ │ 16,667   │ │   340    │  │
│ └──────────┘ └──────────┘ └──────────┘ └──────────┘  │
├─────────────────────────────────────────────────────────┤
│ Revenue Trend (Line Chart - Recharts)                  │
│ [Chart: date vs revenue, date vs ordersCount]          │
├─────────────────────────────────────────────────────────┤
│ Row (2 columns)                                         │
│ ┌────────────────────┐  ┌────────────────────────────┐│
│ │ Order Status Dist. │  │ Top 5 Mahsulotlar         ││
│ │ (Pie Chart)        │  │ (Table)                   ││
│ └────────────────────┘  └────────────────────────────┘│
├─────────────────────────────────────────────────────────┤
│ Top 5 Mijozlar (Table - full width)                    │
└─────────────────────────────────────────────────────────┘

Components (Ant Design):
- PageHeader (orqaga button, title)
- DatePicker.RangePicker
- Card
- Statistic
- Row, Col
- Table
- Badge
- Space
- Typography
- Recharts: LineChart, PieChart

Features:
1. Header:
   - Orqaga button (navigate back)
   - Tenant nomi + bot username
   - Status badge

2. Date Range Picker:
   - Default: oxirgi 30 kun
   - onChange da API ga query params yuborish (from, to)

3. KPI Cards (Statistic components):
   - Daromad (DollarOutlined icon)
   - Buyurtmalar (ShoppingCartOutlined icon)
   - O'rtacha (RiseOutlined icon)
   - Mijozlar (UserOutlined icon)

4. Revenue Trend Chart (Recharts):
   - LineChart
   - X-axis: date (format: "Jan 15")
   - Y-axis: revenue
   - 2 lines: revenue (blue), ordersCount (green)
   - Tooltip: custom (date, revenue formatted, orders)
   - Responsive

5. Order Status Pie Chart:
   - Status translations:
     * NEW → "Yangi"
     * CONFIRMED → "Tasdiqlangan"
     * SHIPPING → "Yetkazilmoqda"
     * DELIVERED → "Yetkazildi"
     * CANCELLED → "Bekor qilindi"
   - Colors: gray, blue, orange, green, red
   - Legend
   - Tooltip

6. Top Products Table:
   - Columns: # (rank), Mahsulot, Sotilgan, Daromad
   - Top 3 rows highlighted (gold, silver, bronze background)

7. Top Clients Table:
   - Columns: #, Mijoz, Telefon, Buyurtmalar, Jami sarflagan
   - Phone format: +998 (90) 123-45-67

## TYPESCRIPT TYPES (types.ts)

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

export interface DashboardKPIs {
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  totalClients: number;
  pendingOrdersCount: number;
}

export interface RevenueTrendItem {
  date: string;
  revenue: number;
  ordersCount: number;
}

export interface StatusDistItem {
  status: string;
  count: number;
}

export interface TopProduct {
  _id: string;
  title: string;
  totalSold: number;
  revenue: number;
}

export interface TopClient {
  _id: string;
  fullName: string;
  phone: string;
  ordersCount: number;
  totalSpent: number;
}

export interface DashboardData {
  kpis: DashboardKPIs;
  revenueTrend: RevenueTrendItem[];
  statusDistribution: StatusDistItem[];
  topProducts: TopProduct[];
  topClients: TopClient[];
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

## API SERVICE (services/api.ts)

Axios instance yaratish:
- Base URL: http://localhost:3000
- Request interceptor: Authorization header qo'shish
- Error handling

Methods:
```typescript
export const tenantApi = {
  getTenantsCards: async (): Promise<TenantCardsResponse> => {
    const response = await api.get('/super-admin/tenants/cards');
    return response.data;
  },

  getTenantDashboard: async (
    tenantId: string,
    from?: string,
    to?: string
  ): Promise<TenantDashboardResponse> => {
    const params = new URLSearchParams();
    if (from) params.append('from', from);
    if (to) params.append('to', to);

    const response = await api.get(
      `/super-admin/tenants/${tenantId}/dashboard?${params.toString()}`
    );
    return response.data;
  }
};
```

## HELPER FUNCTIONS (utils/format.ts)

```typescript
// Raqamlarni format qilish
export const formatNumber = (num: number): string => {
  return num.toLocaleString('uz-UZ');
};

// Pulni format qilish
export const formatMoney = (amount: number): string => {
  return `${formatNumber(amount)} so'm`;
};

// Telefon format qilish
export const formatPhone = (phone: string): string => {
  // +998901234567 -> +998 (90) 123-45-67
  if (!phone.startsWith('+998')) return phone;
  const digits = phone.slice(4);
  return `+998 (${digits.slice(0, 2)}) ${digits.slice(2, 5)}-${digits.slice(5, 7)}-${digits.slice(7)}`;
};

// Status badge rangini olish
export const getStatusBadge = (status: string) => {
  const statusConfig = {
    ACTIVE: { color: 'success', text: 'Faol' },
    PAUSED: { color: 'warning', text: "To'xtatilgan" },
    EXPIRED: { color: 'error', text: 'Muddati tugagan' }
  };
  return statusConfig[status] || { color: 'default', text: status };
};

// Order status tarjimasi
export const translateOrderStatus = (status: string): string => {
  const translations = {
    NEW: 'Yangi',
    CONFIRMED: 'Tasdiqlangan',
    SHIPPING: 'Yetkazilmoqda',
    DELIVERED: 'Yetkazildi',
    CANCELLED: 'Bekor qilindi'
  };
  return translations[status] || status;
};
```

## COMPONENT STRUCTURE

src/
  pages/
    AdminDashboard/
      TenantsDashboard.tsx       (asosiy sahifa)
      TenantDetail.tsx           (detail sahifa)
  components/
    admin/
      PlatformStatsCards.tsx     (platform statistics)
      TenantCard.tsx             (bitta tenant card)
      RevenueTrendChart.tsx      (line chart)
      OrderStatusChart.tsx       (pie chart)
      TopProductsTable.tsx       (table)
      TopClientsTable.tsx        (table)
  services/
    api.ts
  types/
    admin.types.ts
  utils/
    format.ts

## ROUTING (React Router)

```tsx
import { Routes, Route } from 'react-router-dom';

<Routes>
  <Route path="/admin/tenants" element={<TenantsDashboard />} />
  <Route path="/admin/tenants/:id" element={<TenantDetail />} />
</Routes>
```

## QOSHIMCHA REQUIREMENTS

1. Loading states:
   - Ant Design Spin component
   - Skeleton for cards

2. Error handling:
   - message.error() from Ant Design
   - Retry button

3. Responsive:
   - Mobile: 1 column
   - Tablet: 2 columns
   - Desktop: 3-4 columns

4. Icons:
   - @ant-design/icons dan import qilish
   - DollarOutlined, ShoppingCartOutlined, UserOutlined, etc.

5. Theme:
   - Ant Design default theme
   - Primary color: #1890ff

6. Date formatting:
   - dayjs library ishlatish
   - Format: "DD.MM.YYYY"

Barcha komponentlarni yaratib, to'liq ishlaydigan admin dashboard tayyor qiling.
```

---

## 🎯 Qo'shimcha Promptlar (Agar kerak bo'lsa)

### Agar bitta komponent kerak bo'lsa:

**Prompt: Revenue Trend Chart**
```
Menga Recharts ishlatib revenue trend line chart yaratib ber.

Props:
```typescript
interface RevenueTrendChartProps {
  data: Array<{
    date: string;      // "2025-07-01"
    revenue: number;
    ordersCount: number;
  }>;
}
```

Requirements:
- LineChart with 2 lines
- Line 1: revenue (blue, thick)
- Line 2: ordersCount (green, dashed, secondary Y-axis)
- X-axis: format date as "01 Iyul"
- Tooltip: custom format
- Responsive width
- Card wrapper from Ant Design
```

**Prompt: Order Status Pie Chart**
```
Menga Recharts ishlatib order status pie chart yaratib ber.

Props:
```typescript
interface OrderStatusChartProps {
  data: Array<{
    status: string;  // "NEW", "CONFIRMED", etc.
    count: number;
  }>;
}
```

Requirements:
- PieChart
- Status translations (NEW -> "Yangi", etc.)
- Colors: gray, blue, orange, green, red
- Legend bottom
- Responsive
- Card wrapper
```

**Prompt: Platform Stats Cards**
```
Menga platform statistics cards yaratib ber (Ant Design).

Props:
```typescript
interface PlatformStatsCardsProps {
  stats: {
    totalTenants: number;
    activeTenants: number;
    pausedTenants: number;
    expiredTenants: number;
  };
}
```

Requirements:
- Row with 4 Statistic cards
- Icons from @ant-design/icons
- Responsive (1-2-4 columns)
- Colors: blue, green, orange, red
```

---

**Asosiy promptni AI'ga bering va butun admin panel tayyor bo'ladi! 🚀**
