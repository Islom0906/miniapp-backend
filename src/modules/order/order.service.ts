import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Order, OrderDocument, OrderStatus } from './schemas/order.schema';
import { CreateOrderDto, UpdateOrderStatusDto } from './dto/create-order.dto';
import { Product, ProductDocument } from '../product/schemas/product.schema';
import { Tenant, TenantDocument } from '../tenant/schemas/tenant.schema';
import { Client, ClientDocument } from '../client/schemas/client.schema';
import { Counter, CounterDocument } from './schemas/counter.schema';
import { TelegramService } from '../telegram/telegram.service';

@Injectable()
export class OrderService {
  constructor(
    @InjectModel(Order.name) private readonly orderModel: Model<OrderDocument>,
    @InjectModel(Product.name) private readonly productModel: Model<ProductDocument>,
    @InjectModel(Tenant.name) private readonly tenantModel: Model<TenantDocument>,
    @InjectModel(Client.name) private readonly clientModel: Model<ClientDocument>,
    @InjectModel(Counter.name) private readonly counterModel: Model<CounterDocument>,
    private readonly telegramService: TelegramService,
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

    // 3. Fetch products and calculate total price securely (tamper-proof)
    let totalPrice = 0;
    const orderItemsToSave = [];
    const itemsDetailsForNotification = [];

    for (const item of items) {
      const product = await this.productModel.findById(item.productId).exec();
      if (!product) {
        throw new NotFoundException(`Product with ID "${item.productId}" not found`);
      }

      // Check if product belongs to this tenant
      if (product.tenantId.toString() !== tenantId) {
        throw new BadRequestException(`Product ${product._id} does not belong to tenant ${tenantId}`);
      }

      const itemTotalPrice = product.price * item.quantity;
      totalPrice += itemTotalPrice;

      orderItemsToSave.push({
        productId: new Types.ObjectId(item.productId),
        quantity: item.quantity,
        price: product.price,
      });

      itemsDetailsForNotification.push({
        title: product.title,
        quantity: item.quantity,
        price: product.price,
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
    });
    const savedOrder = await order.save();

    // 5. Update client statistics
    client.ordersCount += 1;
    client.totalSpent += totalPrice;
    await client.save();

    // 6. Send Telegram notification to the store owner's Telegram chat if configured
    if (tenant.ownerChatId && tenant.botToken) {
      const itemsDescription = itemsDetailsForNotification
        .map((item, index) => `${index + 1}. <b>${item.title}</b> x ${item.quantity} - $${item.price * item.quantity}`)
        .join('\n');

      const notificationText = `🛍️ <b>Yangi Buyurtma! (New Order!)</b>\n` +
        `----------------------------------------\n` +
        `<b>Buyurtma ID:</b> #${orderId} (<code>${savedOrder._id}</code>)\n` +
        `<b>Do'kon:</b> ${tenant.name}\n` +
        `<b>Mijoz:</b> ${client.fullName || 'Mijoz'} (${client.phone || 'Noma\'lum'})\n` +
        `<b>Jami summa:</b> $${totalPrice}\n\n` +
        `<b>Mahsulotlar:</b>\n${itemsDescription}\n\n` +
        `<b>Holati:</b> ${OrderStatus.NEW}`;

      await this.telegramService.sendOrderNotification(tenant.botToken, tenant.ownerChatId, notificationText);
    }

    return savedOrder;
  }

  async updateStatus(id: string, updateOrderStatusDto: UpdateOrderStatusDto): Promise<OrderDocument> {
    const order = await this.orderModel.findOneAndUpdate(
      { _id: id, isDeleted: { $ne: true } },
      { $set: { status: updateOrderStatusDto.status } },
      { new: true },
    ).exec();

    if (!order) {
      throw new NotFoundException(`Order with ID "${id}" not found`);
    }

    // Notify owner on status change if available
    const tenant = await this.tenantModel.findById(order.tenantId).exec();
    if (tenant && tenant.ownerChatId && tenant.botToken) {
      const statusText = `🔔 <b>Buyurtma Holati O'zgardi (Order Status Updated)</b>\n` +
        `----------------------------------------\n` +
        `<b>Buyurtma ID:</b> <code>${order._id}</code>\n` +
        `<b>Yangi holat:</b> <b>${order.status}</b>`;
      
      await this.telegramService.sendOrderNotification(tenant.botToken, tenant.ownerChatId, statusText);
    }

    return order;
  }

  async findOne(id: string): Promise<OrderDocument> {
    const order = await this.orderModel.findOne({ _id: id, isDeleted: { $ne: true } })
      .populate('clientId')
      .populate('items.productId')
      .populate({
        path: 'items.productId',
        populate: { path: 'imageIds', model: 'File' }
      })
      .exec();
    if (!order) {
      throw new NotFoundException(`Order with ID "${id}" not found`);
    }
    return order;
  }

  async findAllByTenant(tenantId: string): Promise<OrderDocument[]> {
    return this.orderModel.find({ tenantId: new Types.ObjectId(tenantId), isDeleted: { $ne: true } })
      .populate('clientId')
      .populate('items.productId')
      .populate({
        path: 'items.productId',
        populate: { path: 'imageIds', model: 'File' }
      })
      .exec();
  }
}
