import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { PosRegister, PosRegisterDocument } from './schemas/pos-register.schema';
import { PosShift, PosShiftDocument } from './schemas/pos-shift.schema';
import { PosRefund, PosRefundDocument } from './schemas/pos-refund.schema';
import { Order, OrderDocument, OrderStatus, OrderItemStatus } from '../order/schemas/order.schema';
import { Product, ProductDocument } from '../product/schemas/product.schema';
import { Tenant, TenantDocument } from '../tenant/schemas/tenant.schema';
import { User, UserDocument } from '../../user/user.model';
import { ProductService } from '../product/product.service';
import { TelegramService } from '../telegram/telegram.service';
import { genSalt, hash } from 'bcryptjs';
import { CreateRegisterDto, UpdateRegisterDto } from './dto/create-register.dto';
import { OpenShiftDto } from './dto/open-shift.dto';
import { CloseShiftDto } from './dto/close-shift.dto';
import { CreatePosSaleDto } from './dto/create-pos-sale.dto';
import { UpdatePosSettingsDto } from './dto/update-pos-settings.dto';
import { CreateCashierDto, UpdateCashierDto } from './dto/create-cashier.dto';
import { CreatePosRefundDto } from './dto/create-refund.dto';

@Injectable()
export class PosService {
  private readonly logger = new Logger(PosService.name);

  constructor(
    @InjectModel(PosRegister.name) private readonly registerModel: Model<PosRegisterDocument>,
    @InjectModel(PosShift.name) private readonly shiftModel: Model<PosShiftDocument>,
    @InjectModel(PosRefund.name) private readonly refundModel: Model<PosRefundDocument>,
    @InjectModel(Order.name) private readonly orderModel: Model<OrderDocument>,
    @InjectModel(Product.name) private readonly productModel: Model<ProductDocument>,
    @InjectModel(Tenant.name) private readonly tenantModel: Model<TenantDocument>,
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    private readonly productService: ProductService,
    private readonly telegramService: TelegramService,
  ) {}

  // ==========================================
  // 1. POS REGISTERS (Kassa Nuqtalari)
  // ==========================================

  async getRegisters(tenantId: string): Promise<PosRegisterDocument[]> {
    return this.registerModel
      .find({ tenantId: new Types.ObjectId(tenantId) })
      .sort({ createdAt: 1 })
      .exec();
  }

  async createRegister(tenantId: string, dto: CreateRegisterDto): Promise<PosRegisterDocument> {
    const existing = await this.registerModel.findOne({
      tenantId: new Types.ObjectId(tenantId),
      code: dto.code.trim().toUpperCase(),
    });
    if (existing) {
      throw new BadRequestException(`"${dto.code}" kodli kassa apparati allaqachon mavjud`);
    }

    const register = new this.registerModel({
      tenantId: new Types.ObjectId(tenantId),
      name: dto.name.trim(),
      code: dto.code.trim().toUpperCase(),
      isActive: true,
      currentShiftId: null,
    });
    return register.save();
  }

  async updateRegister(tenantId: string, id: string, dto: UpdateRegisterDto): Promise<PosRegisterDocument> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException("Noto'g'ri kassa apparati ID formati");
    }
    const register = await this.registerModel.findOneAndUpdate(
      { _id: new Types.ObjectId(id), tenantId: new Types.ObjectId(tenantId) },
      { $set: dto },
      { new: true },
    );
    if (!register) {
      throw new NotFoundException('Kassa apparati topilmadi');
    }
    return register;
  }

  // ==========================================
  // 2. POS SHIFTS (Kassa Smenalari)
  // ==========================================

  async openShift(tenantId: string, cashierId: string, dto: OpenShiftDto): Promise<PosShiftDocument> {
    if (!Types.ObjectId.isValid(dto.registerId)) {
      throw new BadRequestException("Noto'g'ri kassa apparati ID formati");
    }

    const register = await this.registerModel.findOne({
      _id: new Types.ObjectId(dto.registerId),
      tenantId: new Types.ObjectId(tenantId),
      isActive: true,
    });
    if (!register) {
      throw new NotFoundException('Kassa apparati topilmadi yoki faol emas');
    }

    // Check if there is already an active shift on this register
    const activeShift = await this.shiftModel.findOne({
      tenantId: new Types.ObjectId(tenantId),
      registerId: register._id,
      status: 'OPEN',
    });
    if (activeShift) {
      throw new BadRequestException('Ushbu kassa apparatida faol smena mavjud. Avvalgi smenani yoping.');
    }

    // Calculate next shift number for this tenant
    const lastShift = await this.shiftModel
      .findOne({ tenantId: new Types.ObjectId(tenantId) })
      .sort({ shiftNumber: -1 })
      .exec();
    const nextShiftNumber = (lastShift?.shiftNumber || 0) + 1;

    const newShift = new this.shiftModel({
      tenantId: new Types.ObjectId(tenantId),
      registerId: register._id,
      cashierId: new Types.ObjectId(cashierId),
      shiftNumber: nextShiftNumber,
      openedAt: new Date(),
      status: 'OPEN',
      openingCash: dto.openingCash,
      cashSales: 0,
      cardSales: 0,
      qrSales: 0,
      totalSales: 0,
      totalDiscounts: 0,
      salesCount: 0,
      refundsAmount: 0,
      cashRefunds: 0,
      expectedCash: dto.openingCash,
      actualCash: null,
      discrepancy: 0,
      notes: dto.notes || null,
    });

    const savedShift = await newShift.save();

    // Link currentShiftId to register
    register.currentShiftId = savedShift._id as Types.ObjectId;
    await register.save();

    return savedShift;
  }

  async getCurrentShift(tenantId: string, registerId: string): Promise<any> {
    if (!Types.ObjectId.isValid(registerId)) {
      throw new BadRequestException("Noto'g'ri kassa apparati ID formati");
    }

    const shift = await this.shiftModel
      .findOne({
        tenantId: new Types.ObjectId(tenantId),
        registerId: new Types.ObjectId(registerId),
        status: 'OPEN',
      })
      .populate('cashierId', 'fullName email phone')
      .populate('registerId', 'name code')
      .exec();

    if (!shift) {
      return null;
    }

    const expectedCash = (shift.openingCash || 0) + (shift.cashSales || 0) - (shift.cashRefunds || 0);

    return {
      id: shift._id.toString(),
      shiftNumber: shift.shiftNumber,
      registerId: shift.registerId,
      cashier: shift.cashierId,
      status: shift.status,
      openedAt: shift.openedAt,
      openingCash: shift.openingCash,
      cashSales: shift.cashSales,
      cardSales: shift.cardSales,
      qrSales: shift.qrSales,
      totalSales: shift.totalSales,
      totalDiscounts: shift.totalDiscounts,
      salesCount: shift.salesCount,
      refundsAmount: shift.refundsAmount,
      cashRefunds: shift.cashRefunds,
      expectedCash,
      notes: shift.notes,
    };
  }

  async closeShift(tenantId: string, cashierId: string, dto: CloseShiftDto): Promise<PosShiftDocument> {
    if (!Types.ObjectId.isValid(dto.shiftId)) {
      throw new BadRequestException("Noto'g'ri smena ID formati");
    }

    const shift = await this.shiftModel.findOne({
      _id: new Types.ObjectId(dto.shiftId),
      tenantId: new Types.ObjectId(tenantId),
      status: 'OPEN',
    });
    if (!shift) {
      throw new NotFoundException('Ochiq smena topilmadi yoki allaqachon yopilgan');
    }

    const expectedCash = (shift.openingCash || 0) + (shift.cashSales || 0) - (shift.cashRefunds || 0);
    const discrepancy = dto.actualCash - expectedCash;

    shift.status = 'CLOSED';
    shift.closedAt = new Date();
    shift.expectedCash = expectedCash;
    shift.actualCash = dto.actualCash;
    shift.discrepancy = discrepancy;
    if (dto.notes) {
      shift.notes = shift.notes ? `${shift.notes} | ${dto.notes}` : dto.notes;
    }

    const savedShift = await shift.save();

    // Clear currentShiftId on register
    await this.registerModel.updateOne(
      { _id: shift.registerId },
      { $set: { currentShiftId: null } },
    );

    // Asynchronous Telegram alert if discrepancy or group connected
    this.sendShiftSummaryTelegram(tenantId, savedShift).catch((err) =>
      this.logger.error('Telegram notification on shift close error:', err),
    );

    return savedShift;
  }

  async getShifts(tenantId: string, registerId?: string, limit = 20, page = 1) {
    const query: any = { tenantId: new Types.ObjectId(tenantId) };
    if (registerId && Types.ObjectId.isValid(registerId)) {
      query.registerId = new Types.ObjectId(registerId);
    }
    const skip = (Math.max(1, page) - 1) * limit;

    const [items, total] = await Promise.all([
      this.shiftModel
        .find(query)
        .populate('cashierId', 'fullName email')
        .populate('registerId', 'name code')
        .sort({ shiftNumber: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.shiftModel.countDocuments(query),
    ]);

    return { items, total, page, limit };
  }

  // ==========================================
  // 3. POS SALES CHECKOUT (Savdo va Chek)
  // ==========================================

  async createPosSale(tenantId: string, cashierId: string, dto: CreatePosSaleDto) {
    if (!Types.ObjectId.isValid(dto.registerId)) {
      throw new BadRequestException("Noto'g'ri kassa apparati ID formati");
    }

    // 1. Verify open shift for this register
    const shift = await this.shiftModel.findOne({
      tenantId: new Types.ObjectId(tenantId),
      registerId: new Types.ObjectId(dto.registerId),
      status: 'OPEN',
    });
    if (!shift) {
      throw new BadRequestException('Ushbu kassa apparatida faol smena topilmadi. Savdo qilishdan oldin smena oching.');
    }

    const tenant = await this.tenantModel.findById(tenantId).exec();
    if (!tenant) {
      throw new NotFoundException("Do'kon (tenant) topilmadi");
    }

    // 2. Validate items, calculate line totals and discounts
    let subtotal = 0;
    let itemsDiscountTotal = 0;
    const orderItems: any[] = [];
    const receiptItems: any[] = [];

    for (const item of dto.items) {
      const lineOriginalTotal = item.price * item.quantity;
      let lineDiscount = 0;

      if (item.discountType === 'percentage' && item.discountValue) {
        lineDiscount = Math.round(lineOriginalTotal * (Math.min(100, item.discountValue) / 100));
      } else if (item.discountType === 'amount' && item.discountValue) {
        lineDiscount = Math.min(lineOriginalTotal, item.discountValue);
      }
      item.discountAmount = lineDiscount;

      subtotal += lineOriginalTotal;
      itemsDiscountTotal += lineDiscount;

      orderItems.push({
        productId: new Types.ObjectId(item.productId),
        variantId: item.variantId ? new Types.ObjectId(item.variantId) : undefined,
        quantity: item.quantity,
        price: item.price,
        discountType: item.discountType,
        discountValue: item.discountValue || 0,
        discountAmount: lineDiscount,
        status: OrderItemStatus.CONFIRMED,
      });
    }

    // 3. Calculate Cart-level discount
    const remainingAfterItemDiscounts = Math.max(0, subtotal - itemsDiscountTotal);
    let cartDiscountAmount = 0;
    if (dto.cartDiscountType === 'percentage' && dto.cartDiscountValue) {
      cartDiscountAmount = Math.round(remainingAfterItemDiscounts * (Math.min(100, dto.cartDiscountValue) / 100));
    } else if (dto.cartDiscountType === 'amount' && dto.cartDiscountValue) {
      cartDiscountAmount = Math.min(remainingAfterItemDiscounts, dto.cartDiscountValue);
    }

    const totalDiscount = itemsDiscountTotal + cartDiscountAmount;
    const finalTotalAmount = Math.max(0, subtotal - totalDiscount);

    // 4. Validate payment breakdown against finalTotalAmount
    const paidCash = Math.max(0, (dto.paymentBreakdown.cash || 0) - (dto.paymentBreakdown.change || 0));
    const paidCard = dto.paymentBreakdown.card || 0;
    const paidQr = dto.paymentBreakdown.qr || 0;
    const totalPaid = paidCash + paidCard + paidQr;

    if (totalPaid !== finalTotalAmount) {
      throw new BadRequestException(
        `To'lov summasi yakuniy hisobga mos emas. Kutilayotgan summa: ${finalTotalAmount} UZS, Kiritilgan: ${totalPaid} UZS`,
      );
    }

    // 5. Atomic Stock Reduction (with automatic rollback on failure)
    const decremented: Array<{ productId: Types.ObjectId; variantId?: Types.ObjectId; quantity: number }> = [];

    for (const item of dto.items) {
      const prodId = new Types.ObjectId(item.productId);
      if (item.variantId) {
        const varId = new Types.ObjectId(item.variantId);
        const res = await this.productModel.updateOne(
          {
            _id: prodId,
            tenantId: new Types.ObjectId(tenantId),
            'variants._id': varId,
            'variants.stockCount': { $gte: item.quantity },
            isDeleted: { $ne: true },
          },
          { $inc: { 'variants.$.stockCount': -item.quantity } },
        );
        if (res.modifiedCount === 0) {
          await this.rollbackStock(tenantId, decremented);
          throw new BadRequestException(`Mahsulot varianti ombor qoldig'i yetarli emas`);
        }
        decremented.push({ productId: prodId, variantId: varId, quantity: item.quantity });
      } else {
        const res = await this.productModel.updateOne(
          {
            _id: prodId,
            tenantId: new Types.ObjectId(tenantId),
            stockCount: { $gte: item.quantity },
            isDeleted: { $ne: true },
          },
          { $inc: { stockCount: -item.quantity } },
        );
        if (res.modifiedCount === 0) {
          await this.rollbackStock(tenantId, decremented);
          throw new BadRequestException(`Mahsulot ombor qoldig'i yetarli emas`);
        }
        decremented.push({ productId: prodId, quantity: item.quantity });
      }
    }

    // 6. Generate unique orderId & receiptNumber
    const lastOrder = await this.orderModel
      .findOne({ tenantId: new Types.ObjectId(tenantId) })
      .sort({ orderId: -1 })
      .exec();
    const nextOrderId = (lastOrder?.orderId || 0) + 1;
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const receiptNumber = `POS-${dateStr}-${String(nextOrderId).padStart(4, '0')}`;

    // 7. Save Order
    const order = new this.orderModel({
      tenantId: new Types.ObjectId(tenantId),
      orderId: nextOrderId,
      channel: 'pos',
      registerId: new Types.ObjectId(dto.registerId),
      posShiftId: shift._id,
      cashierId: new Types.ObjectId(cashierId),
      receiptNumber,
      items: orderItems,
      totalPrice: finalTotalAmount,
      totalDiscount,
      cartDiscountType: dto.cartDiscountType,
      cartDiscountValue: dto.cartDiscountValue || 0,
      cartDiscountAmount,
      paymentMethod: dto.paymentMethod,
      paymentBreakdown: {
        cash: dto.paymentBreakdown.cash || 0,
        card: dto.paymentBreakdown.card || 0,
        qr: dto.paymentBreakdown.qr || 0,
        change: dto.paymentBreakdown.change || 0,
      },
      status: OrderStatus.COMPLETED,
      comment: dto.notes || undefined,
    });

    const savedOrder = await order.save();

    // 8. Update Shift Financials
    await this.shiftModel.updateOne(
      { _id: shift._id },
      {
        $inc: {
          salesCount: 1,
          totalSales: finalTotalAmount,
          totalDiscounts: totalDiscount,
          cashSales: paidCash,
          cardSales: paidCard,
          qrSales: paidQr,
        },
      },
    );

    // 9. Prepare receipt details for thermal print
    const register = await this.registerModel.findById(dto.registerId).exec();
    const cashier = await this.userModel.findById(cashierId).exec();

    // Fetch product titles for print template
    for (const item of dto.items) {
      const prod = await this.productModel.findById(item.productId).exec();
      let itemName = prod?.title || 'Mahsulot';
      if (item.variantId && prod?.variants) {
        const v = (prod.variants as any[]).find((vr: any) => vr._id.toString() === item.variantId);
        if (v && v.attributes) {
          const vals = v.attributes instanceof Map ? Array.from(v.attributes.values()) : Object.values(v.attributes);
          if (vals.length > 0) {
            itemName += ` (${vals.join(' / ')})`;
          }
        }
      }
      receiptItems.push({
        name: itemName,
        quantity: item.quantity,
        price: item.price,
        discountAmount: item.discountAmount,
        total: item.price * item.quantity - (item.discountAmount || 0),
      });
    }

    const posSettings = tenant.posSettings || ({} as any);

    return {
      id: savedOrder._id.toString(),
      receiptNumber,
      orderId: nextOrderId,
      channel: 'pos',
      totalAmount: finalTotalAmount,
      totalDiscount,
      paymentMethod: dto.paymentMethod,
      paymentBreakdown: savedOrder.paymentBreakdown,
      status: savedOrder.status,
      createdAt: (savedOrder as any).createdAt || new Date(),
      receiptDetails: {
        storeName: tenant.name,
        registerName: register?.name || 'Kassa',
        cashierName: cashier?.fullName || cashier?.email || 'Kassir',
        header: posSettings.receiptHeader || "Do'konimizga xush kelibsiz!",
        footer: posSettings.receiptFooter || "Xaridingiz uchun rahmat! Qaytarish 14 kun ichida.",
        paperWidth: posSettings.receiptPaperWidth || 58,
        items: receiptItems,
        subtotal,
        cartDiscount: cartDiscountAmount,
        total: finalTotalAmount,
        change: dto.paymentBreakdown.change || 0,
      },
    };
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

  // ==========================================
  // 4. BARCODE SCAN & SEARCH DELEGATES
  // ==========================================

  async scanProduct(tenantId: string, barcode: string) {
    return this.productService.scanPosBarcode(tenantId, barcode);
  }

  async searchProducts(tenantId: string, q: string) {
    return this.productService.searchPosProducts(tenantId, q);
  }

  // ==========================================
  // TELEGRAM NOTIFICATIONS
  // ==========================================

  private async sendShiftSummaryTelegram(tenantId: string, shift: PosShiftDocument) {
    try {
      const tenant = await this.tenantModel.findById(tenantId).exec();
      if (!tenant || !tenant.botToken) return;

      const register = await this.registerModel.findById(shift.registerId).exec();
      const cashier = await this.userModel.findById(shift.cashierId).exec();

      let text = `📊 <b>Kassa Z-Hisoboti (#${shift.shiftNumber})</b>\n\n`;
      text += `🏢 <b>Do'kon:</b> ${tenant.name}\n`;
      text += `💻 <b>Kassa:</b> ${register?.name || 'Kassa'}\n`;
      text += `👤 <b>Kassir:</b> ${cashier?.fullName || cashier?.email || 'Kassir'}\n\n`;
      text += `💰 <b>Boshlang'ich qoldiq:</b> ${shift.openingCash?.toLocaleString()} UZS\n`;
      text += `💵 <b>Naqd savdo:</b> ${shift.cashSales?.toLocaleString()} UZS\n`;
      text += `💳 <b>Karta savdo:</b> ${shift.cardSales?.toLocaleString()} UZS\n`;
      text += `📱 <b>QR savdo:</b> ${shift.qrSales?.toLocaleString()} UZS\n`;
      text += `🛍 <b>Jami savdo (${shift.salesCount} ta):</b> ${shift.totalSales?.toLocaleString()} UZS\n`;
      text += `🏷 <b>Berilgan chegirmalar:</b> ${shift.totalDiscounts?.toLocaleString()} UZS\n`;
      text += `↩️ <b>Qaytarishlar:</b> ${shift.refundsAmount?.toLocaleString()} UZS\n\n`;
      text += `📥 <b>Kutilayotgan naqd pul:</b> ${shift.expectedCash?.toLocaleString()} UZS\n`;
      text += `📥 <b>Haqiqiy naqd pul:</b> ${shift.actualCash?.toLocaleString()} UZS\n`;

      if (shift.discrepancy !== 0) {
        const sign = (shift.discrepancy || 0) > 0 ? '+' : '';
        text += `⚠️ <b>KASSA TAFOVUTI:</b> ${sign}${shift.discrepancy?.toLocaleString()} UZS\n`;
      } else {
        text += `✅ <b>Kassa tafovuti:</b> 0 UZS (To'liq mos)\n`;
      }

      if (tenant.telegramGroupId && tenant.telegramGroupId < 0) {
        await this.telegramService.sendOrderNotification(tenant.botToken, tenant.telegramGroupId, text);
      }
      if (tenant.ownerChatId) {
        await this.telegramService.sendOrderNotification(tenant.botToken, Number(tenant.ownerChatId), text);
      }
    } catch (err) {
      this.logger.error('Error sending shift Telegram notification:', err);
    }
  }

  // ==========================================
  // 5. POS SETTINGS (Do'kon Kassa Sozlamalari)
  // ==========================================

  async getPosSettings(tenantId: string) {
    const tenant = await this.tenantModel.findById(tenantId).exec();
    if (!tenant) throw new NotFoundException("Do'kon topilmadi");
    return (
      tenant.posSettings || {
        receiptHeader: "Do'konimizga xush kelibsiz!",
        receiptFooter: "Xaridingiz uchun rahmat! Qaytarish 14 kun ichida.",
        receiptPaperWidth: 58,
        allowedPaymentMethods: ['CASH', 'CARD', 'QR', 'SPLIT'],
        enableBarcodeScanner: true,
        enableAutoPrintReceipt: true,
      }
    );
  }

  async updatePosSettings(tenantId: string, dto: UpdatePosSettingsDto) {
    const tenant = await this.tenantModel.findById(tenantId).exec();
    if (!tenant) throw new NotFoundException("Do'kon topilmadi");

    if (!tenant.posSettings) {
      tenant.posSettings = {
        receiptHeader: "Do'konimizga xush kelibsiz!",
        receiptFooter: "Xaridingiz uchun rahmat! Qaytarish 14 kun ichida.",
        receiptPaperWidth: 58,
        allowedPaymentMethods: ['CASH', 'CARD', 'QR', 'SPLIT'],
        enableBarcodeScanner: true,
        enableAutoPrintReceipt: true,
      };
    }
    if (dto.receiptHeader !== undefined) tenant.posSettings.receiptHeader = dto.receiptHeader;
    if (dto.receiptFooter !== undefined) tenant.posSettings.receiptFooter = dto.receiptFooter;
    if (dto.receiptPaperWidth !== undefined) tenant.posSettings.receiptPaperWidth = dto.receiptPaperWidth;
    if (dto.allowedPaymentMethods !== undefined) tenant.posSettings.allowedPaymentMethods = dto.allowedPaymentMethods;
    if (dto.enableBarcodeScanner !== undefined) tenant.posSettings.enableBarcodeScanner = dto.enableBarcodeScanner;
    if (dto.enableAutoPrintReceipt !== undefined) tenant.posSettings.enableAutoPrintReceipt = dto.enableAutoPrintReceipt;

    tenant.markModified('posSettings');
    await tenant.save();
    return tenant.posSettings;
  }

  // ==========================================
  // 6. CASHIERS CRUD (Kassir Xodimlar)
  // ==========================================

  async getCashiers(tenantId: string) {
    const cashiers = await this.userModel
      .find({
        tenantId: new Types.ObjectId(tenantId),
        role: 'CASHIER',
      })
      .select('-password')
      .sort({ createdAt: -1 })
      .exec();

    return cashiers.map((c) => ({
      id: c._id.toString(),
      fullName: c.fullName,
      email: c.email,
      phone: c.phone,
      role: c.role,
      isActive: c.isActive,
      cashierPermissions: c.cashierPermissions,
      createdAt: (c as any).createdAt,
    }));
  }

  async createCashier(tenantId: string, dto: CreateCashierDto) {
    const existing = await this.userModel.findOne({ email: dto.email.trim().toLowerCase() });
    if (existing) {
      throw new BadRequestException('Ushbu email bilan foydalanuvchi allaqachon mavjud');
    }

    const salt = await genSalt(10);
    const hashedPassword = await hash(dto.password, salt);

    const cashier = new this.userModel({
      fullName: dto.fullName.trim(),
      email: dto.email.trim().toLowerCase(),
      password: hashedPassword,
      phone: dto.phone || null,
      role: 'CASHIER',
      tenantId: new Types.ObjectId(tenantId),
      isActive: true,
      cashierPermissions: dto.cashierPermissions || {
        canDiscount: true,
        canRefund: true,
        canCloseShift: true,
      },
    });

    const saved = await cashier.save();
    return {
      id: saved._id.toString(),
      fullName: saved.fullName,
      email: saved.email,
      phone: saved.phone,
      role: saved.role,
      isActive: saved.isActive,
      cashierPermissions: saved.cashierPermissions,
    };
  }

  async updateCashier(tenantId: string, cashierId: string, dto: UpdateCashierDto) {
    if (!Types.ObjectId.isValid(cashierId)) {
      throw new BadRequestException("Noto'g'ri kassir ID formati");
    }

    const cashier = await this.userModel.findOne({
      _id: new Types.ObjectId(cashierId),
      tenantId: new Types.ObjectId(tenantId),
      role: 'CASHIER',
    });
    if (!cashier) {
      throw new NotFoundException('Kassir topilmadi');
    }

    if (dto.fullName !== undefined) cashier.fullName = dto.fullName.trim();
    if (dto.phone !== undefined) cashier.phone = dto.phone;
    if (dto.isActive !== undefined) cashier.isActive = dto.isActive;
    if (dto.cashierPermissions) {
      cashier.cashierPermissions = {
        canDiscount: dto.cashierPermissions.canDiscount ?? cashier.cashierPermissions?.canDiscount ?? true,
        canRefund: dto.cashierPermissions.canRefund ?? cashier.cashierPermissions?.canRefund ?? true,
        canCloseShift: dto.cashierPermissions.canCloseShift ?? cashier.cashierPermissions?.canCloseShift ?? true,
      };
    }
    if (dto.password) {
      const salt = await genSalt(10);
      cashier.password = await hash(dto.password, salt);
    }

    const saved = await cashier.save();
    return {
      id: saved._id.toString(),
      fullName: saved.fullName,
      email: saved.email,
      phone: saved.phone,
      role: saved.role,
      isActive: saved.isActive,
      cashierPermissions: saved.cashierPermissions,
    };
  }

  // ==========================================
  // 7. POS REFUNDS (Chek Qaytarish)
  // ==========================================

  async createRefund(tenantId: string, cashierId: string, dto: CreatePosRefundDto) {
    if (!Types.ObjectId.isValid(dto.orderId) || !Types.ObjectId.isValid(dto.registerId)) {
      throw new BadRequestException("Noto'g'ri ID formati");
    }

    // 1. Verify active shift for this register
    const shift = await this.shiftModel.findOne({
      tenantId: new Types.ObjectId(tenantId),
      registerId: new Types.ObjectId(dto.registerId),
      status: 'OPEN',
    });
    if (!shift) {
      throw new BadRequestException(
        "Ushbu kassa apparatida faol smena topilmadi. Qaytarish uchun smena ochiq bo'lishi shart.",
      );
    }

    // 2. Verify order
    const order = await this.orderModel.findOne({
      _id: new Types.ObjectId(dto.orderId),
      tenantId: new Types.ObjectId(tenantId),
      isDeleted: { $ne: true },
    });
    if (!order) {
      throw new NotFoundException('Buyurtma / Savdo cheki topilmadi');
    }

    // 3. Check previous refunds for this order and validate payment method refund cap
    const previousRefunds = await this.refundModel.find({
      tenantId: new Types.ObjectId(tenantId),
      orderId: order._id,
    });

    const alreadyRefundedByMethod = previousRefunds
      .filter((r) => r.refundPaymentMethod === dto.refundPaymentMethod)
      .reduce((sum, r) => sum + (r.totalRefundAmount || 0), 0);

    let maxAllowedRefundForMethod = 0;
    if (order.paymentBreakdown) {
      if (dto.refundPaymentMethod === 'CASH') maxAllowedRefundForMethod = order.paymentBreakdown.cash || 0;
      if (dto.refundPaymentMethod === 'CARD') maxAllowedRefundForMethod = order.paymentBreakdown.card || 0;
      if (dto.refundPaymentMethod === 'QR') maxAllowedRefundForMethod = order.paymentBreakdown.qr || 0;
    } else {
      if (order.paymentMethod === dto.refundPaymentMethod) {
        maxAllowedRefundForMethod = order.totalPrice;
      }
    }

    // 4. Calculate total refund amount from items
    let totalRefundAmount = 0;
    const refundItems: any[] = [];

    for (const item of dto.items) {
      const lineRefundAmount = item.refundAmount || item.price * item.quantity;
      totalRefundAmount += lineRefundAmount;

      refundItems.push({
        productId: new Types.ObjectId(item.productId),
        variantId: item.variantId ? new Types.ObjectId(item.variantId) : undefined,
        quantity: item.quantity,
        price: item.price,
        refundAmount: lineRefundAmount,
      });

      // Restock: increment stock count
      if (item.variantId) {
        await this.productModel.updateOne(
          {
            _id: new Types.ObjectId(item.productId),
            tenantId: new Types.ObjectId(tenantId),
            'variants._id': new Types.ObjectId(item.variantId),
          },
          { $inc: { 'variants.$.stockCount': item.quantity } },
        );
      } else {
        await this.productModel.updateOne(
          { _id: new Types.ObjectId(item.productId), tenantId: new Types.ObjectId(tenantId) },
          { $inc: { stockCount: item.quantity } },
        );
      }
    }

    if (alreadyRefundedByMethod + totalRefundAmount > maxAllowedRefundForMethod) {
      throw new BadRequestException(
        `"${dto.refundPaymentMethod}" usulida qaytarilayotgan summa (${(alreadyRefundedByMethod + totalRefundAmount).toLocaleString()} UZS) ushbu to'lov turi bo'yicha to'langan summadan (${maxAllowedRefundForMethod.toLocaleString()} UZS) oshib ketdi.`,
      );
    }

    // 5. Create PosRefund record
    const refund = new this.refundModel({
      tenantId: new Types.ObjectId(tenantId),
      orderId: order._id,
      registerId: new Types.ObjectId(dto.registerId),
      posShiftId: shift._id,
      cashierId: new Types.ObjectId(cashierId),
      items: refundItems,
      totalRefundAmount,
      refundPaymentMethod: dto.refundPaymentMethod,
      reason: dto.reason || null,
    });
    const savedRefund = await refund.save();

    // 6. Update Shift metrics
    shift.refundsAmount = (shift.refundsAmount || 0) + totalRefundAmount;
    if (dto.refundPaymentMethod === 'CASH') {
      shift.cashRefunds = (shift.cashRefunds || 0) + totalRefundAmount;
      shift.expectedCash = Math.max(0, (shift.expectedCash || 0) - totalRefundAmount);
    }
    await shift.save();

    return savedRefund;
  }
}
