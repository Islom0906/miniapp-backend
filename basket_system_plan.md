# Implementation Plan: Savat (Basket) va Buyurtma Tizimini Variant ID orqali Joriy Etish

Ushbu loyiha orqali storefront mijozlari uchun savat tizimi yaratiladi va u variantlarga (variants) ega mahsulotlarni unikal `variantId` orqali to'liq qo'llab-quvvatlaydi. Shuningdek, bazada variantlar uchun persistent (turg'un) `_id` generatsiya qilish ta'minlanadi.

---

## 1. Goal Description (Maqsad)
- Mahsulot variantlariga persistent `_id` (ObjectId) berish va ularni bazada saqlash (Mongoose in-memory tasodifiy generatsiyasini o'chirish).
- Mijozlar uchun savat (`Basket`) modulini yaratish va variantlarni `variantId` orqali savatga qo'shish.
- Savat ustida amallar (qo'shish, yangilash, o'chirish, tozalash) bajarish.
- Savatdan buyurtma yaratish (Checkout), ombor holatini (`inStock`) mahsulot/variant darajasida tekshirish va checkoutdan so'ng savatni avtomatik tozalash.
- Admin panel (miniapp-admin) uchun mijoz savatini sidebar panelda ko'rsatish API endpointini joriy qilish.

---

## 2. Bajariladigan ishlar xulosasi (Summary of Work)

1. **Persistent Variant IDs:** `product.schema.ts` va `seed-data.ts` fayllaridan `_id: false` sozlamasini olib tashlash va Mongoose nested schema yordamida variantlar uchun bazada doimiy `_id` saqlanishini ta'minlash.
2. **Baza seedlarini yangilash:** `npm run seed:data` buyrug'ini ishga tushirib, bazadagi mahsulot variantlarini turg'un `_id` lar bilan qayta yaratish.
3. **Savat Moduli (Basket Module):** Yangi schema, servis va controller yaratib, `productId` va ixtiyoriy `variantId` (ObjectId) saqlaydigan savat tizimini qurish.
4. **Ombor va Chegirma tekshiruvi:** Savatga qo'shish va checkout jarayonida mahsulot yoki uning varianti omborda borligi (`inStock: true`) tekshiriladi. Narx hisoblashda `discount_price > 0` bo'lsa chegirma narxi, aks holda bazaviy `price` olinadi.
5. **Checkout Integratsiyasi:** `orderService.createFromBasket` orqali savatdagi tovarlarni buyurtmaga aylantirish, umumiy summani hisoblash va savatni tozalash.
6. **Admin Sidebar API:** `GET /tenant-admin/clients/:id/basket` endpointi orqali admin paneldagi mijozlar sahifasida savat ma'lumotlarini ko'rsatish.

---

## 3. Proposed Changes (Taklif etilayotgan o'zgarishlar)

### 3.1 Mahsulot Sxemasi va Seedlarni Turg'unlashtirish

#### [MODIFY] `src/modules/product/schemas/product.schema.ts`
Variantlar uchun subdocument schema yaratamiz. Shunda har bir variant bazada o'zining turg'un `_id` siga ega bo'ladi.
```typescript
@Schema()
export class ProductVariant {
  @Prop({ type: Number, required: false })
  price?: number;

  @Prop({ type: Number, required: false })
  discount_price?: number;

  @Prop({ type: Number, required: false })
  cost_price?: number;

  @Prop({ type: Boolean, default: true })
  inStock?: boolean;

  @Prop({ type: Map, of: String, default: {} })
  attributes: Map<string, string>;
}
export const ProductVariantSchema = SchemaFactory.createForClass(ProductVariant);

// Product klassi ichidagi variants maydoni:
  @Prop({ type: [ProductVariantSchema], default: [] })
  variants?: ProductVariant[];
```

#### [MODIFY] `src/seeds/seed-data.ts`
Variants schema ta'rifidan `_id: false` olib tashlanadi:
```typescript
  variants: [{
    // _id: false olib tashlandi. Mongoose bazaga doimiy _id yozadi.
    price: { type: Number, required: false },
    discount_price: { type: Number, required: false },
    cost_price: { type: Number, required: false },
    inStock: { type: Boolean, default: true },
    attributes: { type: Map, of: String, default: {} }
  }],
```

---

### 3.2 Savat Modulini Yaratish (Basket Module)

#### [NEW] `src/modules/basket/schemas/basket.schema.ts`
Savat elementlariga persistent `variantId` (ObjectId) qo'shiladi.
```typescript
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument, Types } from 'mongoose';

export type BasketDocument = HydratedDocument<Basket>;

@Schema({ _id: false })
export class BasketItem {
  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true })
  productId: Types.ObjectId;

  @Prop({ type: mongoose.Schema.Types.ObjectId, required: false })
  variantId?: Types.ObjectId;

  @Prop({ required: true, type: Number, min: 1 })
  quantity: number;
}

@Schema({
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: (doc, ret: any) => {
      ret.id = ret._id ? ret._id.toString() : '';
      delete ret.__v;
      return ret;
    },
  },
  toObject: { virtuals: true },
})
export class Basket {
  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true })
  tenantId: Types.ObjectId;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true, unique: true, index: true })
  clientId: Types.ObjectId;

  @Prop({ type: [BasketItem], default: [] })
  items: BasketItem[];
}

export const BasketSchema = SchemaFactory.createForClass(Basket);
```

#### [NEW] `src/modules/basket/dto/basket.dto.ts`
```typescript
import { IsNotEmpty, IsNumber, IsMongoId, Min, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AddToBasketDto {
  @ApiProperty({ description: 'Mahsulot IDsi', example: '60d0fe4f5311236168a109cc' })
  @IsMongoId()
  @IsNotEmpty()
  productId: string;

  @ApiProperty({ description: 'Variant IDsi (agar tanlangan bo\'lsa)', example: '60d0fe4f5311236168a109cd', required: false })
  @IsMongoId()
  @IsOptional()
  variantId?: string;

  @ApiProperty({ description: 'Miqdori', example: 1, required: false })
  @IsNumber()
  @Min(1)
  @IsOptional()
  quantity?: number;
}

export class UpdateBasketItemDto {
  @ApiProperty({ description: 'Mahsulot IDsi', example: '60d0fe4f5311236168a109cc' })
  @IsMongoId()
  @IsNotEmpty()
  productId: string;

  @ApiProperty({ description: 'Variant IDsi (agar mavjud bo\'lsa)', example: '60d0fe4f5311236168a109cd', required: false })
  @IsMongoId()
  @IsOptional()
  variantId?: string;

  @ApiProperty({ description: 'Yangi miqdori (0 bo\'lsa savatdan o\'chadi)', example: 5 })
  @IsNumber()
  @Min(0)
  @IsNotEmpty()
  quantity: number;
}
```

#### [NEW] `src/modules/basket/basket.service.ts`
```typescript
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Basket, BasketDocument } from './schemas/basket.schema';
import { Product, ProductDocument } from '../product/schemas/product.schema';

@Injectable()
export class BasketService {
  constructor(
    @InjectModel(Basket.name) private readonly basketModel: Model<BasketDocument>,
    @InjectModel(Product.name) private readonly productModel: Model<ProductDocument>,
  ) {}

  async getOrCreateBasket(clientId: string, tenantId: string): Promise<BasketDocument> {
    let basket = await this.basketModel.findOne({ clientId: new Types.ObjectId(clientId) })
      .populate('items.productId')
      .exec();

    if (!basket) {
      basket = new this.basketModel({
        clientId: new Types.ObjectId(clientId),
        tenantId: new Types.ObjectId(tenantId),
        items: [],
      });
      await basket.save();
    }
    return basket;
  }

  async addToBasket(clientId: string, tenantId: string, productId: string, variantId?: string, quantityToAdd = 1): Promise<BasketDocument> {
    const product = await this.productModel.findById(productId).exec();
    if (!product) {
      throw new NotFoundException(`Mahsulot topilmadi`);
    }
    if (product.tenantId.toString() !== tenantId) {
      throw new BadRequestException(`Ushbu mahsulot do'konga tegishli emas`);
    }

    // Omborda borligini tekshirish (inStock)
    if (variantId) {
      const variant = product.variants?.find(v => (v as any)._id.toString() === variantId);
      if (!variant) {
        throw new NotFoundException(`Mahsulot varianti topilmadi`);
      }
      if (variant.inStock === false) {
        throw new BadRequestException(`Mahsulot varianti omborda qolmagan`);
      }
    } else {
      if (product.inStock === false) {
        throw new BadRequestException(`Mahsulot omborda qolmagan`);
      }
    }

    const basket = await this.getOrCreateBasket(clientId, tenantId);
    
    // Guruhlash tekshiruvi (productId va variantId bo'yicha)
    const itemIndex = basket.items.findIndex(item => 
      item.productId.toString() === productId && 
      (variantId ? item.variantId?.toString() === variantId : !item.variantId)
    );

    if (itemIndex > -1) {
      basket.items[itemIndex].quantity += quantityToAdd;
    } else {
      basket.items.push({
        productId: new Types.ObjectId(productId),
        variantId: variantId ? new Types.ObjectId(variantId) : undefined,
        quantity: quantityToAdd,
      });
    }

    await basket.save();
    return this.getOrCreateBasket(clientId, tenantId);
  }

  async updateItemQuantity(clientId: string, tenantId: string, productId: string, variantId: string | undefined, quantity: number): Promise<BasketDocument> {
    const basket = await this.getOrCreateBasket(clientId, tenantId);
    
    const itemIndex = basket.items.findIndex(item => 
      item.productId.toString() === productId && 
      (variantId ? item.variantId?.toString() === variantId : !item.variantId)
    );

    if (itemIndex > -1) {
      if (quantity <= 0) {
        basket.items.splice(itemIndex, 1);
      } else {
        // Omborni qayta tekshirish
        const product = await this.productModel.findById(productId).exec();
        if (!product) {
          throw new NotFoundException(`Mahsulot topilmadi`);
        }
        if (variantId) {
          const variant = product.variants?.find(v => (v as any)._id.toString() === variantId);
          if (!variant || variant.inStock === false) {
            throw new BadRequestException(`Mahsulot varianti omborda qolmagan`);
          }
        } else {
          if (product.inStock === false) {
            throw new BadRequestException(`Mahsulot omborda qolmagan`);
          }
        }
        basket.items[itemIndex].quantity = quantity;
      }
      await basket.save();
    } else if (quantity > 0) {
      return this.addToBasket(clientId, tenantId, productId, variantId, quantity);
    }

    return this.getOrCreateBasket(clientId, tenantId);
  }

  async removeItem(clientId: string, tenantId: string, productId: string, variantId?: string): Promise<BasketDocument> {
    const basket = await this.getOrCreateBasket(clientId, tenantId);
    basket.items = basket.items.filter(item => 
      !(item.productId.toString() === productId && 
        (variantId ? item.variantId?.toString() === variantId : !item.variantId))
    );
    await basket.save();
    return this.getOrCreateBasket(clientId, tenantId);
  }

  async clearBasket(clientId: string): Promise<void> {
    await this.basketModel.updateOne(
      { clientId: new Types.ObjectId(clientId) },
      { $set: { items: [] } }
    ).exec();
  }
}
```

#### [NEW] `src/modules/basket/basket.controller.ts`
```typescript
import { Controller, Get, Post, Put, Delete, Body, Query, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { BasketService } from './basket.service';
import { AddToBasketDto, UpdateBasketItemDto } from './dto/basket.dto';
import { ClientJwtAuthGuard } from '../../auth/guards/client-jwt.guard';

@ApiTags('Storefront - Basket')
@Controller('v1/store/basket')
@UseGuards(ClientJwtAuthGuard)
@ApiBearerAuth()
export class BasketController {
  constructor(private readonly basketService: BasketService) {}

  @Get()
  @ApiOperation({ summary: 'Mijoz savatini ko\'rish' })
  async getBasket(@Req() req: any) {
    const clientId = req.user._id.toString();
    const tenantId = req.user.tenantId.toString();
    return this.basketService.getOrCreateBasket(clientId, tenantId);
  }

  @Post('add')
  @ApiOperation({ summary: 'Savatga mahsulot qo\'shish' })
  async addToBasket(@Req() req: any, @Body() dto: AddToBasketDto) {
    const clientId = req.user._id.toString();
    const tenantId = req.user.tenantId.toString();
    return this.basketService.addToBasket(clientId, tenantId, dto.productId, dto.variantId, dto.quantity || 1);
  }

  @Put('update')
  @ApiOperation({ summary: 'Savatdagi mahsulot miqdorini o\'zgartirish' })
  async updateItemQuantity(@Req() req: any, @Body() dto: UpdateBasketItemDto) {
    const clientId = req.user._id.toString();
    const tenantId = req.user.tenantId.toString();
    return this.basketService.updateItemQuantity(clientId, tenantId, dto.productId, dto.variantId, dto.quantity);
  }

  @Delete('remove')
  @ApiOperation({ summary: 'Savatdan mahsulotni o\'chirish' })
  async removeItem(
    @Req() req: any, 
    @Query('productId') productId: string,
    @Query('variantId') variantId?: string,
  ) {
    const clientId = req.user._id.toString();
    const tenantId = req.user.tenantId.toString();
    return this.basketService.removeItem(clientId, tenantId, productId, variantId);
  }

  @Delete('clear')
  @ApiOperation({ summary: 'Savatni tozalash' })
  async clearBasket(@Req() req: any) {
    const clientId = req.user._id.toString();
    await this.basketService.clearBasket(clientId);
    return { success: true, message: 'Savat tozalandi' };
  }
}
```

#### [NEW] `src/modules/basket/basket.module.ts`
```typescript
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BasketController } from './basket.controller';
import { BasketService } from './basket.service';
import { Basket, BasketSchema } from './schemas/basket.schema';
import { Product, ProductSchema } from '../product/schemas/product.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Basket.name, schema: BasketSchema },
      { name: Product.name, schema: ProductSchema },
    ]),
  ],
  controllers: [BasketController],
  providers: [BasketService],
  exports: [BasketService],
})
export class BasketModule {}
```

---

### 3.3 Buyurtma Tizimini Variantlar va Savat bilan Integratsiya Qilish

#### [MODIFY] `src/modules/order/schemas/order.schema.ts`
`OrderItem` sxemasiga `variantId` va `variantAttributes` maydonlari qo'shiladi.
```typescript
@Schema({ _id: false })
export class OrderItem {
  @Prop({ type: Types.ObjectId, ref: 'Product', required: true })
  productId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, required: false })
  variantId?: Types.ObjectId;

  @Prop({ type: Map, of: String, required: false })
  variantAttributes?: Map<string, string>;

  @Prop({ required: true })
  quantity: number;

  @Prop({ required: true })
  price: number;

  @Prop({ type: Number, required: false, default: 0 })
  cost_price?: number;

  @Prop({ type: String, enum: OrderItemStatus, default: OrderItemStatus.PENDING })
  status: OrderItemStatus;
}
```

#### [MODIFY] `src/modules/order/dto/create-order.dto.ts`
`OrderItemDto` ga `variantId` qo'shiladi. Savatdan checkout qilish uchun `CreateOrderFromBasketDto` qo'shiladi.
```typescript
export class OrderItemDto {
  @ApiProperty({ description: 'Product ID', example: '60d0fe4f5311236168a109cc' })
  @IsString()
  @IsNotEmpty()
  productId: string;

  @ApiProperty({ description: 'Variant ID (agar mavjud bo\'lsa)', example: '60d0fe4f5311236168a109cd', required: false })
  @IsString()
  @IsOptional()
  variantId?: string;

  @ApiProperty({ description: 'Quantity purchased', example: 2 })
  @IsNumber()
  @IsNotEmpty()
  quantity: number;
}

export class CreateOrderFromBasketDto {
  @ApiProperty({ description: 'Delivery address text', example: 'Chilanzar, Tashkent', required: false })
  @IsString()
  @IsOptional()
  address?: string;

  @ApiProperty({ description: 'Latitude of delivery location', example: 41.311081, required: false })
  @IsNumber()
  @IsOptional()
  lat?: number;

  @ApiProperty({ description: 'Longitude of delivery location', example: 69.240562, required: false })
  @IsNumber()
  @IsOptional()
  lng?: number;

  @ApiProperty({ description: 'Delivery Type (DELIVERY or PICKUP)', enum: DeliveryType, default: DeliveryType.DELIVERY, required: false })
  @IsEnum(DeliveryType)
  @IsOptional()
  deliveryType?: DeliveryType;

  @ApiProperty({ description: 'Additional comment/notes for the order', example: 'Podyezd 3, domofon 45', required: false })
  @IsString()
  @IsOptional()
  comment?: string;
}
```

#### [MODIFY] `src/modules/order/order.service.ts`
```typescript
  // ... imports
  import { BasketService } from '../basket/basket.service';
  import { CreateOrderFromBasketDto } from './dto/create-order.dto';

  // Constructor ichiga qo'shish:
  constructor(
    // ...
    private readonly basketService: BasketService,
  ) {}

  // create metodini o'zgartirish:
  async create(createOrderDto: CreateOrderDto): Promise<OrderDocument> {
    const { tenantId, clientId, items } = createOrderDto;

    const tenant = await this.tenantModel.findById(tenantId).exec();
    if (!tenant) {
      throw new NotFoundException(`Tenant with ID "${tenantId}" not found`);
    }

    const client = await this.clientModel.findOne({ _id: clientId, tenantId, isBlocked: { $ne: true } }).exec();
    if (!client) {
      throw new NotFoundException(`Client with ID "${clientId}" not found or is blocked`);
    }

    if (items.length === 0) {
      throw new BadRequestException('Order items cannot be empty');
    }

    const rate = await this.tenantService.getActiveRate(tenantId);
    let totalPrice = 0;
    const orderItemsToSave = [];
    const itemsDetailsForNotification = [];

    for (const item of items) {
      const product = await this.productModel.findById(item.productId).exec();
      if (!product) {
        throw new NotFoundException(`Product with ID "${item.productId}" not found`);
      }

      if (product.tenantId.toString() !== tenantId) {
        throw new BadRequestException(`Product ${product._id} does not belong to tenant ${tenantId}`);
      }

      // Variant narxini yoki bazaviy mahsulot narxini aniqlash (discount_price prioriteti bilan)
      let basePrice = product.price;
      let discountPrice = product.discount_price;
      let costPrice = product.cost_price || 0;
      let variantTitle = '';
      let variantAttributes = undefined;

      if (item.variantId) {
        const variant = product.variants?.find(v => (v as any)._id.toString() === item.variantId);
        if (!variant) {
          throw new NotFoundException(`Mahsulot varianti topilmadi: ${item.variantId}`);
        }
        if (variant.inStock === false) {
          throw new BadRequestException(`"${product.title}" mahsulot varianti omborda qolmagan`);
        }

        if (product.hasVariantPricing) {
          basePrice = variant.price ?? product.price;
          discountPrice = variant.discount_price ?? product.discount_price;
          costPrice = variant.cost_price ?? product.cost_price ?? 0;
        }

        variantAttributes = variant.attributes;

        if (variant.attributes) {
          const attrs = [];
          for (const [key, value] of variant.attributes.entries()) {
            attrs.push(`${key}: ${value}`);
          }
          if (attrs.length > 0) {
            variantTitle = ` (${attrs.join(', ')})`;
          }
        }
      } else {
        if (product.inStock === false) {
          throw new BadRequestException(`"${product.title}" mahsuloti omborda qolmagan`);
        }
      }

      // Chegirma narxi noldan katta bo'lsa, u ustuvor hisoblanadi
      const activeProductPrice = (discountPrice && discountPrice > 0 ? discountPrice : basePrice);
      const productPrice = activeProductPrice * rate;
      const productCostPrice = costPrice * rate;
      const itemTotalPrice = productPrice * item.quantity;
      totalPrice += itemTotalPrice;

      orderItemsToSave.push({
        productId: new Types.ObjectId(item.productId),
        variantId: item.variantId ? new Types.ObjectId(item.variantId) : undefined,
        variantAttributes,
        quantity: item.quantity,
        price: productPrice,
        cost_price: productCostPrice,
        status: OrderItemStatus.PENDING,
      });

      itemsDetailsForNotification.push({
        title: `${product.title}${variantTitle}`,
        quantity: item.quantity,
        price: productPrice,
      });
    }

    const counter = await this.counterModel.findOneAndUpdate(
      { _id: new Types.ObjectId(tenantId) },
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    ).exec();
    const orderId = counter.seq;

    const order = new this.orderModel({
      tenantId: new Types.ObjectId(tenantId),
      clientId: new Types.ObjectId(clientId),
      items: orderItemsToSave,
      totalPrice,
      orderId,
      status: OrderStatus.NEW,
      address: createOrderDto.address,
      lat: createOrderDto.lat,
      lng: createOrderDto.lng,
      deliveryType: createOrderDto.deliveryType || DeliveryType.DELIVERY,
      comment: createOrderDto.comment,
    });
    const savedOrder = await order.save();

    client.ordersCount += 1;
    client.totalSpent += totalPrice;
    if (createOrderDto.address) client.address = createOrderDto.address;
    if (createOrderDto.lat !== undefined) client.lat = createOrderDto.lat;
    if (createOrderDto.lng !== undefined) client.lng = createOrderDto.lng;
    await client.save();

    if (tenant.ownerChatId && tenant.botToken) {
      const itemsDescription = itemsDetailsForNotification
        .map((item, index) => `${index + 1}. <b>${item.title}</b> x ${item.quantity} - $${item.price * item.quantity}`)
        .join('\n');

      let locationText = '';
      if (createOrderDto.address) locationText += `<b>Manzil:</b> ${createOrderDto.address}\n`;
      if (createOrderDto.lat && createOrderDto.lng) {
        locationText += `<b>Geolokatsiya:</b> <a href="https://www.google.com/maps?q=${createOrderDto.lat},${createOrderDto.lng}">Xaritada ko'rish 📍</a>\n`;
      }

      const deliveryTypeText = createOrderDto.deliveryType === DeliveryType.PICKUP
        ? 'O\'zi olib ketish (Pickup) 🏃‍♂️'
        : 'Yetkazib berish (Delivery) 🚗';

      let commentText = '';
      if (createOrderDto.comment) commentText = `<b>Mijoz izohi:</b> <i>${createOrderDto.comment}</i>\n`;

      const notificationText = `🛍️ <b>Yangi Buyurtma!</b>\n` +
        `----------------------------------------\n` +
        `<b>Buyurtma ID:</b> #${orderId}\n` +
        `<b>Do'kon:</b> ${tenant.name}\n` +
        `<b>Mijoz:</b> ${client.fullName || 'Mijoz'} (${client.phone || 'Noma\'lum'})\n` +
        `<b>Yetkazib berish:</b> ${deliveryTypeText}\n` +
        locationText +
        commentText +
        `<b>Jami summa:</b> ${totalPrice.toLocaleString('ru-RU')} sum\n\n` +
        `<b>Mahsulotlar:</b>\n${itemsDescription}\n\n` +
        `<b>Holati:</b> ${OrderStatus.NEW}`;

      await this.telegramService.sendOrderNotification(tenant.botToken, tenant.ownerChatId, notificationText);
    }

    return savedOrder;
  }

  // createFromBasket:
  async createFromBasket(clientId: string, tenantId: string, dto: CreateOrderFromBasketDto): Promise<OrderDocument> {
    const basket = await this.basketService.getOrCreateBasket(clientId, tenantId);
    if (!basket || basket.items.length === 0) {
      throw new BadRequestException('Savat bo\'sh. Bo\'sh savat bilan buyurtma berib bo\'lmaydi.');
    }

    const orderItems: OrderItemDto[] = basket.items.map(item => ({
      productId: item.productId.toString(),
      variantId: item.variantId?.toString(),
      quantity: item.quantity,
    }));

    const createOrderDto: CreateOrderDto = {
      tenantId,
      clientId,
      items: orderItems,
      address: dto.address,
      lat: dto.lat,
      lng: dto.lng,
      deliveryType: dto.deliveryType,
      comment: dto.comment,
    };

    const savedOrder = await this.create(createOrderDto);

    // Buyurtma muvaffaqiyatli bo'lsa, savatni tozalash
    await this.basketService.clearBasket(clientId);

    return savedOrder;
  }
```

#### [MODIFY] `src/modules/order/order.module.ts`
`OrderModule` ga `BasketModule` importini qo'shish.

#### [MODIFY] `src/modules/tenant/storefront.controller.ts`
Savat orqali buyurtma berish endpointini qo'shish (`placeOrderFromBasket`).

---

### 3.4 Admin Dashboard API (Clients Page sidebar integratsiyasi)

#### [MODIFY] `src/modules/client/client.module.ts`
`ClientModule` ga `BasketModule` importini qo'shish.

#### [MODIFY] `src/modules/client/client-admin.controller.ts`
Mijoz savatini ko'rish API endpointi:
```typescript
  @Get(':id/basket')
  @ApiOperation({ summary: 'Get client basket by ID (for admin sidebar detailed view)' })
  async getClientBasket(
    @Query('tenantId') tenantId: string,
    @Param('id') id: string,
  ) {
    return this.basketService.getOrCreateBasket(id, tenantId);
  }
```

---

## 4. Verification Plan (Tekshirish rejasi)

### Manual Verification (Qo'lda tekshirish)
1. **Savatga variantli mahsulot qo'shish:**
   - `POST /v1/store/basket/add` orqali mahsulotni `variantId` bilan qo'shish.
   - Javobda mos element to'g'ri qo'shilganini tekshirish.
2. **Ombor holatini tekshirish (`inStock: false` bo'lganda):**
   - Variantning `inStock` holatini `false` qilib belgilash.
   - `POST /v1/store/basket/add` yuborilganda `400 Bad Request` xatoligi qaytishini tekshirish.
3. **Checkout jarayoni:**
   - `POST /v1/store/orders/checkout` orqali savatdagi variantli mahsulotlarni rasmiylashtirish.
   - Telegram botga tushgan buyurtma xabarida mahsulot nomi yonida tanlangan variant attributes ko'rsatilishini tekshirish.
   - Savat muvaffaqiyatli buyurtmadan so'ng bo'shab qolganini tekshirish.
4. **Admin Sidebar API:**
   - `GET /tenant-admin/clients/:id/basket?tenantId=...` endpointi orqali mijozning savatidagi ma'lumotlar to'g'ri qaytayotganini tekshirish.
