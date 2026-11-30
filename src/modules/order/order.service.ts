import { Injectable, NotFoundException, BadRequestException, Inject, forwardRef, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Order, OrderDocument, OrderStatus, OrderItemStatus, DeliveryType } from './schemas/order.schema';
import { CreateOrderDto, UpdateOrderStatusDto, CreateOrderFromBasketDto, OrderItemDto } from './dto/create-order.dto';
import { Product, ProductDocument } from '../product/schemas/product.schema';
import { Tenant, TenantDocument } from '../tenant/schemas/tenant.schema';
import { Client, ClientDocument } from '../client/schemas/client.schema';
import { Counter, CounterDocument } from './schemas/counter.schema';
import { TelegramService } from '../telegram/telegram.service';
import { TenantService } from '../tenant/tenant.service';
import { BasketService } from '../basket/basket.service';

export const OrderStatusLabelsUz: Record<OrderStatus, { text: string; emoji: string }> = {
  [OrderStatus.NEW]: { text: 'Yangi', emoji: '🟡' },
  [OrderStatus.CONFIRMED]: { text: 'Tasdiqlandi', emoji: '✅' },
  [OrderStatus.SHIPPING]: { text: "Yetkazilmoqda (Yo'lda)", emoji: '🚚' },
  [OrderStatus.DELIVERED]: { text: 'Yetkazib berildi', emoji: '🎁' },
  [OrderStatus.COMPLETED]: { text: 'Yakunlandi', emoji: '🎉' },
  [OrderStatus.CANCELLED]: { text: 'Bekor qilindi', emoji: '❌' },
};

@Injectable()
export class OrderService {
  private readonly logger = new Logger(OrderService.name);

  constructor(
    @InjectModel(Order.name) private readonly orderModel: Model<OrderDocument>,
    @InjectModel(Product.name) private readonly productModel: Model<ProductDocument>,
    @InjectModel(Tenant.name) private readonly tenantModel: Model<TenantDocument>,
    @InjectModel(Client.name) private readonly clientModel: Model<ClientDocument>,
    @InjectModel(Counter.name) private readonly counterModel: Model<CounterDocument>,
    private readonly telegramService: TelegramService,
    @Inject(forwardRef(() => TenantService))
    private readonly tenantService: TenantService,
    private readonly basketService: BasketService,
  ) {}

  async create(createOrderDto: CreateOrderDto): Promise<OrderDocument> {
    const { tenantId, clientId, items } = createOrderDto;

    // 1. Verify tenant exists
    const tenant = await this.tenantModel.findById(tenantId).exec();
    if (!tenant) {
      throw new NotFoundException(`Tenant with ID "${tenantId}" not found`);
    }

    // 2. Verify client exists and is not blocked
    const client = await this.clientModel.findOne({ _id: clientId, tenantId, isBlocked: { $ne: true } }).exec();
    if (!client) {
      throw new NotFoundException(`Client with ID "${clientId}" not found or is blocked`);
    }

    if (items.length === 0) {
      throw new BadRequestException('Order items cannot be empty');
    }

    // 3. Fetch active exchange rate and calculate total price securely (tamper-proof)
    const rate = await this.tenantService.getActiveRate(tenantId);
    let totalPrice = 0;
    const orderItemsToSave = [];
    const itemsDetailsForNotification = [];
    const deductedItems: Array<{ productId: Types.ObjectId; variantId?: Types.ObjectId; quantity: number }> = [];

    for (const item of items) {
      const product = await this.productModel.findById(item.productId).exec();
      if (!product) {
        throw new NotFoundException(`Product with ID "${item.productId}" not found`);
      }

      // Check if product belongs to this tenant
      if (product.tenantId.toString() !== tenantId) {
        throw new BadRequestException(`Product ${product._id} does not belong to tenant ${tenantId}`);
      }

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

      // Concurrency-safe atomic stock reduction (US3)
      if (item.variantId) {
        const updateRes = await this.productModel.updateOne(
          {
            _id: product._id,
            tenantId: new Types.ObjectId(tenantId),
            'variants._id': new Types.ObjectId(item.variantId),
            'variants.stockCount': { $gte: item.quantity },
          },
          { $inc: { 'variants.$.stockCount': -item.quantity } },
        );
        if (updateRes.matchedCount === 0 || updateRes.modifiedCount === 0) {
          await this.rollbackStock(tenantId, deductedItems);
          throw new BadRequestException(
            `"${product.title}" mahsulot varianti omborda yetarli emas yoki tugagan`,
          );
        }
        deductedItems.push({
          productId: product._id,
          variantId: new Types.ObjectId(item.variantId),
          quantity: item.quantity,
        });
      } else {
        const updateRes = await this.productModel.updateOne(
          {
            _id: product._id,
            tenantId: new Types.ObjectId(tenantId),
            stockCount: { $gte: item.quantity },
          },
          { $inc: { stockCount: -item.quantity } },
        );
        if (updateRes.matchedCount === 0 || updateRes.modifiedCount === 0) {
          await this.rollbackStock(tenantId, deductedItems);
          throw new BadRequestException(
            `"${product.title}" mahsuloti omborda yetarli emas yoki tugagan`,
          );
        }
        deductedItems.push({
          productId: product._id,
          quantity: item.quantity,
        });
      }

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

    // Increment and fetch sequence number for tenant
    const counter = await this.counterModel.findOneAndUpdate(
      { _id: new Types.ObjectId(tenantId) },
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    ).exec();
    const orderId = counter.seq;

    // 4. Save order to MongoDB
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

    // 5. Update client statistics and default address/location
    client.ordersCount += 1;
    client.totalSpent += totalPrice;
    if (createOrderDto.address) {
      client.address = createOrderDto.address;
    }
    if (createOrderDto.lat !== undefined) {
      client.lat = createOrderDto.lat;
    }
    if (createOrderDto.lng !== undefined) {
      client.lng = createOrderDto.lng;
    }
    await client.save();

    // 6. Send Telegram notification ONLY to the store's Telegram group when new order is created
    if (tenant.botToken && tenant.telegramGroupId) {
      const itemsDescription = itemsDetailsForNotification
        .map((item, index) => `${index + 1}. <b>${item.title}</b> x ${item.quantity} - $${item.price * item.quantity}`)
        .join('\n');

      let locationText = '';
      if (createOrderDto.address) {
        locationText += `<b>Manzil:</b> ${createOrderDto.address}\n`;
      }
      if (createOrderDto.lat && createOrderDto.lng) {
        locationText += `<b>Geolokatsiya:</b> <a href="https://www.google.com/maps?q=${createOrderDto.lat},${createOrderDto.lng}">Xaritada ko'rish 📍</a>\n`;
      }

      const deliveryTypeText = createOrderDto.deliveryType === DeliveryType.PICKUP
        ? 'O\'zi olib ketish (Pickup) 🏃‍♂️'
        : 'Yetkazib berish (Delivery) 🚗';

      let commentText = '';
      if (createOrderDto.comment) {
        commentText = `<b>Mijoz izohi:</b> <i>${createOrderDto.comment}</i>\n`;
      }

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
        `<b>Holati:</b> 🟡 <b>${OrderStatusLabelsUz[OrderStatus.NEW].text}</b>`;

      try {
        await this.telegramService.sendOrderNotification(tenant.botToken, tenant.telegramGroupId, notificationText);
      } catch (err) {
        this.logger.error(`Failed to send new order notification to telegram group ${tenant.telegramGroupId}:`, err);
      }
    }

    return savedOrder;
  }

  private async rollbackStock(
    tenantId: string,
    items: Array<{ productId: Types.ObjectId; variantId?: Types.ObjectId; quantity: number }>,
  ) {
    for (const it of items) {
      if (it.variantId) {
        await this.productModel.updateOne(
          {
            _id: it.productId,
            tenantId: new Types.ObjectId(tenantId),
            'variants._id': it.variantId,
          },
          { $inc: { 'variants.$.stockCount': it.quantity } },
        );
      } else {
        await this.productModel.updateOne(
          { _id: it.productId, tenantId: new Types.ObjectId(tenantId) },
          { $inc: { stockCount: it.quantity } },
        );
      }
    }
  }

  async updateStatus(id: string, updateOrderStatusDto: UpdateOrderStatusDto): Promise<OrderDocument> {
    const updateData: any = { status: updateOrderStatusDto.status };
    if (updateOrderStatusDto.deliveryLink !== undefined) {
      updateData.deliveryLink = updateOrderStatusDto.deliveryLink;
    }

    const order = await this.orderModel.findOneAndUpdate(
      { _id: id, isDeleted: { $ne: true } },
      { $set: updateData },
      { new: true },
    ).exec();

    if (!order) {
      throw new NotFoundException(`Order with ID "${id}" not found`);
    }

    // Notify group and/or client on status change
    const tenant = await this.tenantModel.findById(order.tenantId).exec();
    if (tenant && tenant.botToken) {
      try {
        const populatedOrder = await this.orderModel.findById(order._id)
          .populate('clientId')
          .populate('items.productId')
          .exec();

        if (populatedOrder) {
          const client: any = populatedOrder.clientId;
          const clientName = client ? (client.fullName || 'Mijoz') : 'Mijoz';
          const clientPhone = client ? (client.phone || 'Noma\'lum') : 'Noma\'lum';

          let itemsDescription = '';
          if (Array.isArray(populatedOrder.items)) {
            itemsDescription = populatedOrder.items
              .map((item: any, index: number) => {
                const product = item.productId;
                const pTitle = product ? (product.title || 'Mahsulot') : 'Mahsulot';
                const price = item.price || (product ? product.price : 0);
                return `${index + 1}. ${pTitle} — ${item.quantity} x ${price?.toLocaleString('ru-RU')} sum = ${((price || 0) * item.quantity).toLocaleString('ru-RU')} sum`;
              })
              .join('\n');
          }

          const statusInfo = OrderStatusLabelsUz[order.status as OrderStatus] || { text: order.status, emoji: '🔄' };

          // 1. Send update to Group
          if (tenant.telegramGroupId) {
            let groupStatusText = `${statusInfo.emoji} <b>Buyurtma Holati Yangilandi!</b>\n` +
              `----------------------------------------\n` +
              `<b>Buyurtma ID:</b> #${populatedOrder.orderId || populatedOrder._id}\n` +
              `<b>Yangi holat:</b> <b>${statusInfo.text}</b>\n` +
              `<b>Mijoz:</b> ${clientName} (${clientPhone})\n` +
              (populatedOrder.address ? `<b>Manzil:</b> ${populatedOrder.address}\n` : '') +
              `<b>Jami summa:</b> ${populatedOrder.totalPrice?.toLocaleString('ru-RU')} sum\n\n` +
              (itemsDescription ? `<b>Mahsulotlar:</b>\n${itemsDescription}\n` : '');

            if (order.deliveryLink) {
              groupStatusText += `\n<b>Kuryer/Kuzatish havolasi:</b> <a href="${order.deliveryLink}">Kuzatish (Track)</a>`;
            }

            await this.telegramService.sendOrderNotification(tenant.botToken, tenant.telegramGroupId, groupStatusText);
          }

          // 2. Send update directly to the Client in bot
          if (client && client.telegramId) {
            let clientStatusText = `📦 <b>Buyurtmangiz holati yangilandi!</b>\n` +
              `----------------------------------------\n` +
              `<b>Buyurtma ID:</b> #${populatedOrder.orderId || populatedOrder._id}\n` +
              `<b>Do'kon:</b> ${tenant.name}\n` +
              `<b>Yangi holat:</b> ${statusInfo.emoji} <b>${statusInfo.text}</b>\n` +
              (populatedOrder.address ? `<b>Manzil:</b> ${populatedOrder.address}\n` : '') +
              `<b>Jami summa:</b> ${populatedOrder.totalPrice?.toLocaleString('ru-RU')} sum\n\n` +
              (itemsDescription ? `<b>Mahsulotlar:</b>\n${itemsDescription}\n\n` : '') +
              (order.deliveryLink ? `<b>Kuryer/Kuzatish:</b> <a href="${order.deliveryLink}">Buyurtmani kuzatish 📍</a>\n\n` : '') +
              `<i>Xaridingiz uchun rahmat!</i>`;

            await this.telegramService.sendOrderNotification(tenant.botToken, client.telegramId, clientStatusText);
          }
        }
      } catch (err) {
        this.logger.error(`Failed to send order status notification for tenant ${tenant._id}:`, err);
      }
    }

    return order;
  }

  async findOne(id: string): Promise<any> {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException(`Order with ID "${id}" not found`);
    }

    const orders = await this.orderModel.aggregate([
      {
        $match: {
          _id: new Types.ObjectId(id),
          isDeleted: { $ne: true },
        },
      },
      {
        $lookup: {
          from: 'clients',
          localField: 'clientId',
          foreignField: '_id',
          as: 'clientId',
        },
      },
      {
        $unwind: { path: '$clientId', preserveNullAndEmptyArrays: true },
      },
      {
        $lookup: {
          from: 'products',
          localField: 'items.productId',
          foreignField: '_id',
          as: 'productsData',
          pipeline: [
            {
              $lookup: {
                from: 'files',
                localField: 'imageIds',
                foreignField: '_id',
                as: 'imageIds',
                pipeline: [{ $project: { url: 1, name: 1, storedName: 1 } }],
              },
            },
          ],
        },
      },
    ]).exec();

    if (!orders || orders.length === 0) {
      throw new NotFoundException(`Order with ID "${id}" not found`);
    }

    const order = orders[0];
    if (order.items && order.productsData) {
      const prodMap = new Map(order.productsData.map((p: any) => [p._id.toString(), p]));
      order.items = order.items.map((item: any) => {
        const prod = prodMap.get(item.productId?.toString());
        return {
          ...item,
          productId: prod || item.productId,
        };
      });
      delete order.productsData;
    }

    return order;
  }

  async findAllByTenant(tenantId: string, status?: string): Promise<any[]> {
    if (!Types.ObjectId.isValid(tenantId)) {
      throw new BadRequestException('Invalid tenant ID');
    }
    const matchQuery: any = {
      tenantId: new Types.ObjectId(tenantId),
      isDeleted: { $ne: true },
    };
    if (status) {
      matchQuery.status = status;
    }

    const orders = await this.orderModel.aggregate([
      { $match: matchQuery },
      { $sort: { createdAt: -1 } },
      {
        $lookup: {
          from: 'clients',
          localField: 'clientId',
          foreignField: '_id',
          as: 'clientId',
        },
      },
      {
        $unwind: { path: '$clientId', preserveNullAndEmptyArrays: true },
      },
      {
        $lookup: {
          from: 'products',
          localField: 'items.productId',
          foreignField: '_id',
          as: 'productsData',
          pipeline: [
            {
              $lookup: {
                from: 'files',
                localField: 'imageIds',
                foreignField: '_id',
                as: 'imageIds',
                pipeline: [{ $project: { url: 1, name: 1, storedName: 1 } }],
              },
            },
          ],
        },
      },
    ]).exec();

    return orders.map((order) => {
      if (order.items && order.productsData) {
        const prodMap = new Map(order.productsData.map((p: any) => [p._id.toString(), p]));
        order.items = order.items.map((item: any) => {
          const prod = prodMap.get(item.productId?.toString());
          return {
            ...item,
            productId: prod || item.productId,
          };
        });
        delete order.productsData;
      }
      return order;
    });
  }

  async findAllByClient(clientId: string, filters: { tenantId?: string; status?: string }): Promise<any[]> {
    if (!Types.ObjectId.isValid(clientId)) {
      throw new BadRequestException('Invalid client ID');
    }
    const matchQuery: any = {
      clientId: new Types.ObjectId(clientId),
      isDeleted: { $ne: true },
    };

    if (filters.tenantId) {
      if (!Types.ObjectId.isValid(filters.tenantId)) {
        throw new BadRequestException('Invalid tenant ID');
      }
      matchQuery.tenantId = new Types.ObjectId(filters.tenantId);
    }
    if (filters.status) {
      matchQuery.status = filters.status;
    }

    const orders = await this.orderModel.aggregate([
      { $match: matchQuery },
      { $sort: { createdAt: -1 } },
      {
        $lookup: {
          from: 'products',
          localField: 'items.productId',
          foreignField: '_id',
          as: 'productsData',
          pipeline: [
            {
              $lookup: {
                from: 'files',
                localField: 'imageIds',
                foreignField: '_id',
                as: 'imageIds',
                pipeline: [{ $project: { url: 1, name: 1, storedName: 1 } }],
              },
            },
          ],
        },
      },
    ]).exec();

    return orders.map((order) => {
      if (order.items && order.productsData) {
        const prodMap = new Map(order.productsData.map((p: any) => [p._id.toString(), p]));
        order.items = order.items.map((item: any) => {
          const prod = prodMap.get(item.productId?.toString());
          return {
            ...item,
            productId: prod || item.productId,
          };
        });
        delete order.productsData;
      }
      return order;
    });
  }


  async cancelOrder(orderId: string, clientId: string): Promise<OrderDocument> {
    if (!Types.ObjectId.isValid(orderId)) {
      throw new BadRequestException('Invalid order ID');
    }
    if (!Types.ObjectId.isValid(clientId)) {
      throw new BadRequestException('Invalid client ID');
    }

    const order = await this.orderModel.findOne({
      _id: orderId,
      clientId: new Types.ObjectId(clientId),
      isDeleted: { $ne: true }
    }).exec();

    if (!order) {
      throw new NotFoundException('Buyurtma topilmadi');
    }

    if (order.status !== OrderStatus.NEW && order.status !== OrderStatus.CONFIRMED) {
      throw new BadRequestException('Ushbu holatdagi buyurtmani bekor qilib bo\'lmaydi');
    }

    order.status = OrderStatus.CANCELLED;
    const savedOrder = await order.save();

    // Notify group and client via telegram
    const tenant = await this.tenantModel.findById(order.tenantId).exec();
    if (tenant && tenant.botToken) {
      const client = await this.clientModel.findById(clientId).exec();
      const clientName = client ? (client.fullName || 'Mijoz') : 'Mijoz';

      // 1. Send cancellation notification to Group
      if (tenant.telegramGroupId) {
        const groupStatusText = `⚠️ <b>Buyurtma bekor qilindi (Mijoz tomonidan)</b>\n` +
          `----------------------------------------\n` +
          `<b>Buyurtma ID:</b> <code>#${order.orderId || order._id}</code>\n` +
          `<b>Mijoz:</b> <code>${clientName}</code>\n` +
          `<b>Holati:</b> ❌ <b>Bekor qilindi</b>\n` +
          `<b>Jami summa:</b> ${order.totalPrice?.toLocaleString('ru-RU')} sum`;

        try {
          await this.telegramService.sendOrderNotification(tenant.botToken, tenant.telegramGroupId, groupStatusText);
        } catch (err) {
          this.logger.error(`Failed to send cancel order notification to group ${tenant.telegramGroupId}:`, err);
        }
      }

      // 2. Send confirmation to Client in bot
      if (client && client.telegramId) {
        const clientStatusText = `❌ <b>Buyurtmangiz bekor qilindi</b>\n` +
          `----------------------------------------\n` +
          `<b>Buyurtma ID:</b> #${order.orderId || order._id}\n` +
          `<b>Do'kon:</b> ${tenant.name}\n` +
          `<b>Holati:</b> ❌ <b>Bekor qilindi</b>\n` +
          `<b>Jami summa:</b> ${order.totalPrice?.toLocaleString('ru-RU')} sum`;

        try {
          await this.telegramService.sendOrderNotification(tenant.botToken, client.telegramId, clientStatusText);
        } catch (err) {
          this.logger.error(`Failed to send cancel notification to client ${client.telegramId}:`, err);
        }
      }
    }

    return this.orderModel.findById(savedOrder._id)
      .populate('items.productId')
      .populate({
        path: 'items.productId',
        populate: { path: 'imageIds', model: 'File' }
      })
      .exec();
  }

  async updateOrderItemStatus(
    orderId: string,
    productId: string,
    status: OrderItemStatus,
  ): Promise<OrderDocument> {
    if (!Types.ObjectId.isValid(orderId)) {
      throw new BadRequestException('Invalid order ID');
    }
    if (!Types.ObjectId.isValid(productId)) {
      throw new BadRequestException('Invalid product ID');
    }

    const order = await this.orderModel.findOne({ _id: orderId, isDeleted: { $ne: true } }).exec();
    if (!order) {
      throw new NotFoundException('Buyurtma topilmadi');
    }

    const itemIndex = order.items.findIndex(item => item.productId.toString() === productId);
    if (itemIndex === -1) {
      throw new BadRequestException('Ushbu mahsulot buyurtma tarkibida topilmadi');
    }

    // Set new status for the item
    const oldStatus = order.items[itemIndex].status;
    order.items[itemIndex].status = status;

    // Recalculate total price: sum of price * quantity for all items that are NOT CANCELLED
    let newTotalPrice = 0;
    for (const item of order.items) {
      if (item.status !== OrderItemStatus.CANCELLED) {
        newTotalPrice += (item.price || 0) * (item.quantity || 0);
      }
    }
    order.totalPrice = newTotalPrice;

    // If all items are CANCELLED, set the general order status to CANCELLED
    const allCancelled = order.items.every(item => item.status === OrderItemStatus.CANCELLED);
    if (allCancelled) {
      order.status = OrderStatus.CANCELLED;
    }

    const savedOrder = await order.save();

    // Populate order
    const populatedOrder = await this.orderModel.findById(savedOrder._id)
      .populate('items.productId')
      .populate({
        path: 'items.productId',
        populate: { path: 'imageIds', model: 'File' }
      })
      .exec();

    // Notify client via Telegram bot if status changed
    if (oldStatus !== status) {
      const product = await this.productModel.findById(productId).exec();
      const productTitle = product ? product.title : 'Mahsulot';
      const tenant = await this.tenantModel.findById(order.tenantId).exec();
      if (tenant && tenant.botToken) {
        const client = await this.clientModel.findById(order.clientId).exec();
        if (client && client.telegramId) {
          let statusTextUz = '';
          if (status === OrderItemStatus.CONFIRMED) {
            statusTextUz = `✅ Tasdiqlandi (CONFIRMED)`;
          } else if (status === OrderItemStatus.CANCELLED) {
            statusTextUz = `❌ Bekor qilindi (CANCELLED)`;
          } else {
            statusTextUz = `⏳ Kutilmoqda (PENDING)`;
          }

          let messageText = `⚠️ <b>Buyurtmangiz tarkibi yangilandi (Order Update)</b>\n` +
            `----------------------------------------\n` +
            `<b>Buyurtma ID:</b> <code>#${order.orderId}</code>\n` +
            `<b>Mahsulot:</b> <i>${productTitle}</i>\n` +
            `<b>Yangi holati:</b> ${statusTextUz}\n` +
            `<b>Yangi umumiy summa:</b> <b>${order.totalPrice.toLocaleString('ru-RU')} sum</b>\n`;

          if (order.status === OrderStatus.CANCELLED) {
            messageText += `\n❌ Barcha mahsulotlar bekor qilinganligi sababli buyurtma to'liq <b>Bekor qilindi (CANCELLED)</b>.`;
          }

          try {
            await this.telegramService.sendOrderNotification(tenant.botToken, client.telegramId, messageText);
          } catch (err) {
            // Log error silently
          }
        }
      }
    }

    return populatedOrder;
  }

  async cancelOrderItem(
    orderId: string,
    productId: string,
    clientId: string,
  ): Promise<OrderDocument> {
    if (!Types.ObjectId.isValid(orderId)) {
      throw new BadRequestException('Invalid order ID');
    }
    if (!Types.ObjectId.isValid(productId)) {
      throw new BadRequestException('Invalid product ID');
    }
    if (!Types.ObjectId.isValid(clientId)) {
      throw new BadRequestException('Invalid client ID');
    }

    const order = await this.orderModel.findOne({
      _id: orderId,
      clientId: new Types.ObjectId(clientId),
      isDeleted: { $ne: true }
    }).exec();

    if (!order) {
      throw new NotFoundException('Buyurtma topilmadi');
    }

    if (order.status !== OrderStatus.NEW && order.status !== OrderStatus.CONFIRMED) {
      throw new BadRequestException('Ushbu holatdagi buyurtma tovarlarini bekor qilib bo\'lmaydi');
    }

    const itemIndex = order.items.findIndex(item => item.productId.toString() === productId);
    if (itemIndex === -1) {
      throw new BadRequestException('Ushbu mahsulot buyurtma tarkibida topilmadi');
    }

    if (order.items[itemIndex].status === OrderItemStatus.CANCELLED) {
      throw new BadRequestException('Ushbu mahsulot allaqachon bekor qilingan');
    }

    order.items[itemIndex].status = OrderItemStatus.CANCELLED;

    // Recalculate total price
    let newTotalPrice = 0;
    for (const item of order.items) {
      if (item.status !== OrderItemStatus.CANCELLED) {
        newTotalPrice += (item.price || 0) * (item.quantity || 0);
      }
    }
    order.totalPrice = newTotalPrice;

    // If all items are CANCELLED, set the general order status to CANCELLED
    const allCancelled = order.items.every(item => item.status === OrderItemStatus.CANCELLED);
    if (allCancelled) {
      order.status = OrderStatus.CANCELLED;
    }

    const savedOrder = await order.save();

    // Notify group and client via telegram
    const tenant = await this.tenantModel.findById(order.tenantId).exec();
    if (tenant && tenant.botToken) {
      const client = await this.clientModel.findById(clientId).exec();
      const clientName = client ? (client.fullName || 'Mijoz') : 'Mijoz';
      const product = await this.productModel.findById(productId).exec();
      const productTitle = product ? (product.title || 'Mahsulot') : 'Mahsulot';

      // 1. Send item cancellation notification to Group
      if (tenant.telegramGroupId) {
        const groupStatusText = `⚠️ <b>Buyurtma tarkibi bekor qilindi (Mijoz tomonidan)</b>\n` +
          `----------------------------------------\n` +
          `<b>Buyurtma ID:</b> <code>#${order.orderId || order._id}</code>\n` +
          `<b>Mijoz:</b> <code>${clientName}</code>\n` +
          `<b>O'chirilgan tovar:</b> <code>${productTitle}</code>\n` +
          `<b>Yangi umumiy summa:</b> <b>${order.totalPrice?.toLocaleString('ru-RU')} sum</b>`;

        try {
          await this.telegramService.sendOrderNotification(tenant.botToken, tenant.telegramGroupId, groupStatusText);
        } catch (err) {
          this.logger.error(`Failed to send cancel order item notification to group ${tenant.telegramGroupId}:`, err);
        }
      }

      // 2. Send confirmation to Client in bot
      if (client && client.telegramId) {
        const clientStatusText = `⚠️ <b>Buyurtmangizdagi tovar bekor qilindi</b>\n` +
          `----------------------------------------\n` +
          `<b>Buyurtma ID:</b> #${order.orderId || order._id}\n` +
          `<b>Do'kon:</b> ${tenant.name}\n` +
          `<b>O'chirilgan tovar:</b> ${productTitle}\n` +
          `<b>Yangi umumiy summa:</b> <b>${order.totalPrice?.toLocaleString('ru-RU')} sum</b>`;

        try {
          await this.telegramService.sendOrderNotification(tenant.botToken, client.telegramId, clientStatusText);
        } catch (err) {
          this.logger.error(`Failed to send cancel item notification to client ${client.telegramId}:`, err);
        }
      }
    }

    return this.orderModel.findById(savedOrder._id)
      .populate('items.productId')
      .populate({
        path: 'items.productId',
        populate: { path: 'imageIds', model: 'File' }
      })
      .exec();
  }

  async createFromBasket(clientId: string, tenantId: string, dto: CreateOrderFromBasketDto): Promise<OrderDocument> {
    const basket = await this.basketService.getOrCreateBasket(clientId, tenantId);
    if (!basket || basket.items.length === 0) {
      throw new BadRequestException('Savat bo\'sh. Bo\'sh savat bilan buyurtma berib bo\'lmaydi.');
    }

    const orderItems: OrderItemDto[] = basket.items.map(item => ({
      productId: item.productId._id ? item.productId._id.toString() : item.productId.toString(),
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

    // Savatni tozalash
    await this.basketService.clearBasket(clientId);

    return savedOrder;
  }
}
