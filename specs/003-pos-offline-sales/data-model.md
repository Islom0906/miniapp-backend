# Ma'lumotlar Modeli: POS Oflayn Savdo va Birlashgan Tizim

**Feature**: `003-pos-offline-sales`  
**Sana**: 2026-10-14  
**Holat**: Yakunlangan (Completed)  

Ushbu hujjat `003-pos-offline-sales` spetsifikatsiyasi uchun barcha ma'lumotlar modellari, Mongoose sxemalari, maydonlar validatsiyasi, indekslar va holatlar almashinuvini (state transitions) belgilaydi.

---

## 1. Sxemalar va Tuzilmalar (Entities)

### 1.1. Tenant Modeli Kengaytmasi (`TenantSchema`)

```typescript
// Savdo kanallari rejimlari
export type SalesChannelMode = 'pos_only' | 'online_only' | 'hybrid';

// POS Kassa Sozlamalari
@Schema({ _id: false })
export class PosSettings {
  @Prop({ type: String, default: "Do'konimizga xush kelibsiz!" })
  receiptHeader: string;

  @Prop({ type: String, default: "Xaridingiz uchun rahmat! Qaytarish 14 kun ichida." })
  receiptFooter: string;

  @Prop({ type: Number, enum: [58, 80], default: 58 })
  receiptPaperWidth: 58 | 80;

  @Prop({
    type: [String],
    enum: ['CASH', 'CARD', 'QR', 'SPLIT'],
    default: ['CASH', 'CARD', 'QR', 'SPLIT'],
  })
  allowedPaymentMethods: string[];

  @Prop({ type: Boolean, default: true })
  enableBarcodeScanner: boolean;

  @Prop({ type: Boolean, default: true })
  enableAutoPrintReceipt: boolean;
}

// Tenant sxemasiga qo'shiladigan maydonlar:
@Prop({ type: String, enum: ['pos_only', 'online_only', 'hybrid'], default: 'hybrid', index: true })
salesChannelMode: SalesChannelMode;

@Prop({ type: PosSettings, default: () => ({}) })
posSettings: PosSettings;

// pos_only rejimida botToken majburiy emas:
@Prop({ required: false, default: null })
botToken?: string;
```

---

### 1.2. Kassa Nuqtasi / Apparati (`PosRegisterSchema`)

Har bir tenantda bir yoki bir nechta jismoniy yoki virtual kassa apparatini (masalan: "Kassa 1", "Kassa 2") ifodalovchi model.

```typescript
export type PosRegisterDocument = HydratedDocument<PosRegister>;

@Schema({ timestamps: true })
export class PosRegister {
  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true })
  tenantId: Types.ObjectId;

  @Prop({ required: true, trim: true })
  name: string; // Masalan: "Kassa 1", "Asosiy kassa"

  @Prop({ required: true, trim: true })
  code: string; // Masalan: "REG-01", "REG-02"

  @Prop({ type: Boolean, default: true })
  isActive: boolean;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'PosShift', default: null })
  currentShiftId?: Types.ObjectId; // Agar smena ochiq bo'lsa faol smena ID si
}

export const PosRegisterSchema = SchemaFactory.createForClass(PosRegister);
PosRegisterSchema.index({ tenantId: 1, code: 1 }, { unique: true });
```

---

### 1.3. Kassa Smenasi (`PosShiftSchema`)

Har bir kassa apparati (`registerId`) va kassir (`cashierId`) kesimida ochiladigan ish smenasi va kunlik moliyaviy hisobot modeli.

```typescript
export type PosShiftStatus = 'OPEN' | 'CLOSED';
export type PosShiftDocument = HydratedDocument<PosShift>;

@Schema({ timestamps: true })
export class PosShift {
  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true })
  tenantId: Types.ObjectId;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'PosRegister', required: true, index: true })
  registerId: Types.ObjectId;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true })
  cashierId: Types.ObjectId;

  @Prop({ required: true })
  shiftNumber: number; // Tenant doirasidagi tartib raqami (1, 2, 3...)

  @Prop({ required: true, default: Date.now })
  openedAt: Date;

  @Prop({ type: Date, default: null })
  closedAt?: Date;

  @Prop({ type: String, enum: ['OPEN', 'CLOSED'], default: 'OPEN', index: true })
  status: PosShiftStatus;

  // Moliyaviy ko'rsatkichlar
  @Prop({ required: true, default: 0 })
  openingCash: number; // Kassa g'aladonidagi boshlang'ich naqd pul

  @Prop({ default: 0 })
  cashSales: number; // Naqd savdo tushumi

  @Prop({ default: 0 })
  cardSales: number; // Terminal/karta savdo tushumi

  @Prop({ default: 0 })
  qrSales: number; // QR savdo tushumi

  @Prop({ default: 0 })
  totalSales: number; // Jami savdo tushumi

  @Prop({ default: 0 })
  totalDiscounts: number; // Smenadagi barcha chegirmalar summasi

  @Prop({ default: 0 })
  salesCount: number; // Amalga oshirilgan savdolar soni

  @Prop({ default: 0 })
  refundsAmount: number; // Qaytarilgan umumiy summa

  @Prop({ default: 0 })
  cashRefunds: number; // Qaytarilgan naqd pul

  @Prop({ default: 0 })
  expectedCash: number; // openingCash + cashSales - cashRefunds

  @Prop({ type: Number, default: null })
  actualCash?: number; // Smenani yopishda kassa g'aladonidagi amaldagi naqd pul

  @Prop({ type: Number, default: 0 })
  discrepancy: number; // actualCash - expectedCash (kamomad yoki ortiqcha pul)

  @Prop({ type: String, default: null })
  notes?: string;
}

export const PosShiftSchema = SchemaFactory.createForClass(PosShift);
PosShiftSchema.index({ tenantId: 1, registerId: 1, status: 1 });
PosShiftSchema.index({ tenantId: 1, shiftNumber: 1 });
```

---

### 1.4. Kassirlar va Huquqlar (`User` modeli kengaytmasi)

Kassirlar tizimga alohida login/parol orqali kiruvchi foydalanuvchilar (`User`) hisoblanadi.

```typescript
export type RoleUser = 'SUPER_ADMIN' | 'TENANT_ADMIN' | 'CASHIER';

@Schema({ _id: false })
export class CashierPermissions {
  @Prop({ type: Boolean, default: true })
  canDiscount: boolean; // Qo'lda chegirma berish huquqi

  @Prop({ type: Boolean, default: false })
  canRefund: boolean; // Tovarni qaytarish (refund) huquqi

  @Prop({ type: Boolean, default: true })
  canCloseShift: boolean; // Smenani yopish huquqi
}

// User sxemasiga qo'shiladigan/kengaytiriladigan maydonlar:
// role enum: ['SUPER_ADMIN', 'TENANT_ADMIN', 'CASHIER']
@Prop({ type: CashierPermissions, default: () => ({ canDiscount: true, canRefund: false, canCloseShift: true }) })
cashierPermissions?: CashierPermissions;
```

---

### 1.5. Mahsulot va Variantlar (`Product` & `ProductVariant` kengaytmasi)

```typescript
// ProductVariant ga qo'shiladigan maydonlar:
@Prop({ type: String, required: false, trim: true })
barcode?: string; // Variant shtrix-kodi

@Prop({ type: String, required: false, trim: true })
sku?: string; // Variant artikuli

@Prop({ type: Number, default: 0 })
stockCount: number; // Variant ombor qoldig'i

// Product asosiy sxemasiga qo'shiladigan maydonlar:
@Prop({ type: String, required: false, default: null, trim: true })
barcode?: string; // Oddiy mahsulot shtrix-kodi

@Prop({ type: String, required: false, default: null, trim: true })
sku?: string; // Oddiy mahsulot artikuli

@Prop({ type: Number, default: 0 })
stockCount: number; // Oddiy mahsulot ombor qoldig'i

// Indekslar (Tezkor skanerlash < 1s)
ProductSchema.index({ tenantId: 1, barcode: 1 });
ProductSchema.index({ tenantId: 1, 'variants.barcode': 1 });
ProductSchema.index({ tenantId: 1, sku: 1 });
ProductSchema.index({ tenantId: 1, 'variants.sku': 1 });
```

---

### 1.6. Buyurtma va Kassa Savdosi (`Order` & `OrderItem` kengaytmasi)

Barcha savdo kanallari (onlayn va oflayn) yagona buyurtma modelida qayd etiladi.

```typescript
export type OrderChannel = 'online' | 'pos';
export type PaymentMethod = 'CASH' | 'CARD' | 'QR' | 'SPLIT';
export type DiscountType = 'percentage' | 'amount';

// OrderItem kengaytmasi:
@Prop({ type: String, enum: ['percentage', 'amount'], required: false })
discountType?: DiscountType;

@Prop({ type: Number, required: false, default: 0 })
discountValue?: number; // Masalan: 10 (%) yoki 5000 (UZS)

@Prop({ type: Number, required: false, default: 0 })
discountAmount?: number; // Hisoblangan chegirma summasi

// Order kengaytmasi:
@Prop({ type: String, enum: ['online', 'pos'], default: 'online', index: true })
channel: OrderChannel;

@Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'PosRegister', required: false, default: null })
registerId?: Types.ObjectId;

@Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'PosShift', required: false, default: null, index: true })
posShiftId?: Types.ObjectId;

@Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false, default: null, index: true })
cashierId?: Types.ObjectId;

@Prop({ type: String, required: false, default: null, index: true })
receiptNumber?: string; // Masalan: "POS-20261014-0001"

@Prop({ type: String, enum: ['CASH', 'CARD', 'QR', 'SPLIT'], default: 'CASH' })
paymentMethod: PaymentMethod;

@Schema({ _id: false })
export class PaymentBreakdown {
  @Prop({ default: 0 })
  cash: number;

  @Prop({ default: 0 })
  card: number;

  @Prop({ default: 0 })
  qr: number;

  @Prop({ default: 0 })
  change: number; // Xaridorga qaytarilgan qaytim puli
}

@Prop({ type: PaymentBreakdown, default: () => ({}) })
paymentBreakdown: PaymentBreakdown;

// Savat darajasidagi umumiy qo'lda chegirma:
@Prop({ type: String, enum: ['percentage', 'amount'], required: false })
cartDiscountType?: DiscountType;

@Prop({ type: Number, default: 0 })
cartDiscountValue?: number;

@Prop({ type: Number, default: 0 })
cartDiscountAmount?: number;

@Prop({ type: Number, default: 0 })
totalDiscount: number; // Tovar chegirmalari + Savat chegirmasi jami
```

---

### 1.7. Tovarni Qaytarish Hujjati (`PosRefundSchema`)

```typescript
export type PosRefundDocument = HydratedDocument<PosRefund>;

@Schema({ timestamps: true })
export class PosRefund {
  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true })
  tenantId: Types.ObjectId;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, index: true })
  orderId: Types.ObjectId;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'PosRegister', required: true })
  registerId: Types.ObjectId;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'PosShift', required: true, index: true })
  posShiftId: Types.ObjectId;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true })
  cashierId: Types.ObjectId;

  @Prop({
    type: [
      {
        productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
        variantId: { type: mongoose.Schema.Types.ObjectId, required: false },
        quantity: { type: Number, required: true },
        price: { type: Number, required: true },
        refundAmount: { type: Number, required: true },
      },
    ],
    required: true,
  })
  items: Array<{
    productId: Types.ObjectId;
    variantId?: Types.ObjectId;
    quantity: number;
    price: number;
    refundAmount: number;
  }>;

  @Prop({ required: true })
  totalRefundAmount: number;

  @Prop({ type: String, enum: ['CASH', 'CARD', 'QR'], required: true })
  refundPaymentMethod: 'CASH' | 'CARD' | 'QR';

  @Prop({ type: String, default: 'Mijoz talabi bilan qaytarildi' })
  reason: string;
}

export const PosRefundSchema = SchemaFactory.createForClass(PosRefund);
PosRefundSchema.index({ tenantId: 1, orderId: 1 });
PosRefundSchema.index({ tenantId: 1, posShiftId: 1 });
```

---

## 2. Holatlar Almashinuvi (State Transitions)

### 2.1. Kassa Nuqtasi (PosRegister)
```mermaid
stateDiagram-v2
    [*] --> INACTIVE: Kassa apparati yaratilganda (agar isActive=false)
    [*] --> ACTIVE_IDLE: Kassa apparati faollashganda (smena yo'q)
    ACTIVE_IDLE --> IN_SHIFT: Kassir smena ochganda (currentShiftId biriktiriladi)
    IN_SHIFT --> ACTIVE_IDLE: Kassir smenani yopganda (currentShiftId = null)
```

### 2.2. Kassa Smenasi (PosShift)
```mermaid
stateDiagram-v2
    [*] --> OPEN: Kassir boshlang'ich naqd pul bilan smena ochadi
    OPEN --> OPEN: Savdolar qilinadi, oraliq X-hisobot ko'riladi
    OPEN --> CLOSED: Kassir kassa g'aladonini sanab, Z-hisobot bilan smenani yopadi
    CLOSED --> [*]
```

### 2.3. POS Savdo Cheki (Order)
```mermaid
stateDiagram-v2
    [*] --> COMPLETED: Savat to'lovi tasdiqlanganda (Ombor qoldig'i kamayadi, Chek chiqadi)
    COMPLETED --> PARTIALLY_REFUNDED: Chekdagi ayrim mahsulotlar qaytarilganda (Mos zaxira tiklanadi)
    COMPLETED --> REFUNDED: Chekdagi barcha tovarlar qaytarilganda (Barcha zaxira to'liq tiklanadi)
```
