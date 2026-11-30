import { Injectable, NotFoundException, BadRequestException, OnApplicationBootstrap, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Tenant, TenantDocument } from './schemas/tenant.schema';
import { User, UserDocument } from '../../user/user.model';
import { CreateTenantDto, CreateTenantWithAdminDto, UpdateTenantDto, UpdateTenantWithAdminDto } from './dto/create-tenant.dto';
import { TelegramService } from '../telegram/telegram.service';
import { genSalt, hash } from 'bcryptjs';
import { Order, OrderDocument, OrderStatus } from '../order/schemas/order.schema';
import { Client, ClientDocument } from '../client/schemas/client.schema';
import { DashboardService } from '../dashboard/dashboard.service';
import { CurrencyRate, CurrencyRateDocument } from './schemas/currency-rate.schema';

@Injectable()
export class TenantService implements OnApplicationBootstrap {
  private readonly logger = new Logger(TenantService.name);

  constructor(
    @InjectModel(Tenant.name) private readonly tenantModel: Model<TenantDocument>,
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @InjectModel(Order.name) private readonly orderModel: Model<OrderDocument>,
    @InjectModel(Client.name) private readonly clientModel: Model<ClientDocument>,
    @InjectModel(CurrencyRate.name) private readonly currencyRateModel: Model<CurrencyRateDocument>,
    private readonly telegramService: TelegramService,
    private readonly dashboardService: DashboardService,
  ) {}

  async onApplicationBootstrap() {
    // Non-blocking background sync so server startup is instantaneous and not stalled by Telegram API latency
    void this.syncWebhooksInBackground();
  }

  private async syncWebhooksInBackground() {
    try {
      const tenants = await this.tenantModel.find({
        botToken: { $exists: true, $ne: null },
        subscriptionStatus: 'ACTIVE',
        isDeleted: { $ne: true },
      });
      for (const tenant of tenants) {
        if (tenant.botToken) {
          await this.telegramService.setBotWebhook(tenant._id.toString(), tenant.botToken);
        }
      }
    } catch (err) {
      this.logger.error('Error auto-syncing Telegram webhooks on startup:', err);
    }
  }

  async create(createTenantDto: CreateTenantDto): Promise<TenantDocument> {
    const user = await this.userModel.findOne({ _id: createTenantDto.ownerId, isDeleted: { $ne: true } });
    if (!user) {
      throw new NotFoundException(`User with ID "${createTenantDto.ownerId}" not found`);
    }

    const tenant = new this.tenantModel(createTenantDto);
    const savedTenant = await tenant.save();

    // Link tenant ID to the User
    user.tenantId = savedTenant._id as Types.ObjectId;
    await user.save();

    // Trigger Telegram Menu Button and Webhook update automatically
    if (savedTenant.botToken) {
      await this.telegramService.setBotMenuButton(savedTenant._id.toString(), savedTenant.botToken);
      await this.telegramService.setBotWebhook(savedTenant._id.toString(), savedTenant.botToken);
    }

    return savedTenant;
  }

  async createWithAdmin(dto: CreateTenantWithAdminDto): Promise<TenantDocument> {
    // 1. Check if email is unique
    const existingUser = await this.userModel.findOne({ email: dto.email });
    if (existingUser) {
      throw new BadRequestException("Bu email bilan foydalanuvchi allaqachon ro'yxatdan o'tgan");
    }

    if (dto.username) {
      const existingUsername = await this.userModel.findOne({ username: dto.username.toLowerCase() });
      if (existingUsername) {
        throw new BadRequestException("Bu username bilan foydalanuvchi allaqachon ro'yxatdan o'tgan");
      }
    }

    // 2. Hash owner password
    const salt = await genSalt(10);
    const passwordHash = await hash(dto.password || '123456', salt);

    // 3. Create user (TENANT_ADMIN)
    const newUser = await this.userModel.create({
      fullName: dto.ownerName,
      email: dto.email,
      username: dto.username ? dto.username.toLowerCase() : undefined,
      password: passwordHash,
      role: 'TENANT_ADMIN',
      phone: dto.phone || null,
      address: dto.address || null,
      isActive: true,
    });

    // 4. Create Tenant
    const tenant = new this.tenantModel({
      name: dto.storeName,
      ownerId: newUser._id,
      ownerName: dto.ownerName,
      salesChannelMode: dto.salesChannelMode || 'hybrid',
      botToken: dto.botToken,
      botUsername: dto.botUsername || null,
      ownerChatId: dto.ownerChatId || null,
      subscriptionStatus: 'ACTIVE',
      address: dto.address || null,
      lat: dto.lat || null,
      lng: dto.lng || null,
      currency: dto.currency || 'UZS',
      modes: dto.modes || 'light',
      lightHex: dto.lightHex || '#0071e3',
      darkHex: dto.darkHex || '#0a84ff',
      navbars: dto.navbars || 'liquid',
      cards: dto.cards || 'classic',
      catalogs: dto.catalogs || 'ribbon',
    });

    const savedTenant = await tenant.save();

    // 5. Link tenant ID to the User
    newUser.tenantId = savedTenant._id as Types.ObjectId;
    await newUser.save();

    // 6. Trigger Telegram Menu Button and Webhook configuration
    if (savedTenant.botToken) {
      await this.telegramService.setBotMenuButton(savedTenant._id.toString(), savedTenant.botToken);
      await this.telegramService.setBotWebhook(savedTenant._id.toString(), savedTenant.botToken);
    }

    return savedTenant;
  }

  async updateWithAdmin(id: string, dto: UpdateTenantWithAdminDto): Promise<TenantDocument> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid Tenant ID format');
    }
    const tenant = await this.tenantModel.findOne({ _id: id, isDeleted: { $ne: true } });
    if (!tenant) {
      throw new NotFoundException(`Tenant with ID "${id}" not found`);
    }

    const user = await this.userModel.findOne({ _id: tenant.ownerId, isDeleted: { $ne: true } });
    if (!user) {
      throw new NotFoundException(`Owner user not found`);
    }

    // 1. Update User info
    if (dto.email !== undefined) {
      const existingUser = await this.userModel.findOne({ email: dto.email, _id: { $ne: user._id } });
      if (existingUser) {
        throw new BadRequestException("Bu email bilan foydalanuvchi allaqachon ro'yxatdan o'tgan");
      }
      user.email = dto.email;
    }

    if (dto.username !== undefined) {
      if (dto.username) {
        const existingUsername = await this.userModel.findOne({ username: dto.username.toLowerCase(), _id: { $ne: user._id } });
        if (existingUsername) {
          throw new BadRequestException("Bu username bilan foydalanuvchi allaqachon ro'yxatdan o'tgan");
        }
        user.username = dto.username.toLowerCase();
      } else {
        user.username = undefined;
      }
    }

    if (dto.ownerName !== undefined) {
      user.fullName = dto.ownerName;
    }

    if (dto.phone !== undefined) {
      user.phone = dto.phone || null;
    }

    if (dto.address !== undefined) {
      user.address = dto.address || null;
    }

    // 2. Hash owner password if provided
    if (dto.password) {
      if (dto.password.length < 6) {
        throw new BadRequestException("Parol kamida 6 ta belgidan iborat bo'lishi kerak");
      }
      const salt = await genSalt(10);
      const passwordHash = await hash(dto.password, salt);
      user.password = passwordHash;
    }

    await user.save();

    // 3. Update Tenant info
    const originalToken = tenant.botToken;
    
    if (dto.storeName !== undefined) {
      tenant.name = dto.storeName;
    }
    if (dto.salesChannelMode !== undefined) {
      tenant.salesChannelMode = dto.salesChannelMode;
    }
    if (dto.ownerName !== undefined) {
      tenant.ownerName = dto.ownerName;
    }
    if (dto.botToken !== undefined) {
      tenant.botToken = dto.botToken;
    }
    if (dto.botUsername !== undefined) {
      tenant.botUsername = dto.botUsername || null;
    }
    if (dto.ownerChatId !== undefined) {
      tenant.ownerChatId = dto.ownerChatId || null;
    }
    if (dto.phone !== undefined) {
      tenant.phone = dto.phone || null;
    }
    if (dto.address !== undefined) {
      tenant.address = dto.address || null;
    }
    if (dto.lat !== undefined) {
      tenant.lat = dto.lat || null;
    }
    if (dto.lng !== undefined) {
      tenant.lng = dto.lng || null;
    }
    if (dto.currency !== undefined) {
      tenant.currency = dto.currency;
    }
    if (dto.modes !== undefined) {
      tenant.modes = dto.modes;
    }
    if (dto.lightHex !== undefined) {
      tenant.lightHex = dto.lightHex;
    }
    if (dto.darkHex !== undefined) {
      tenant.darkHex = dto.darkHex;
    }
    if (dto.navbars !== undefined) {
      tenant.navbars = dto.navbars;
    }
    if (dto.cards !== undefined) {
      tenant.cards = dto.cards;
    }
    if (dto.catalogs !== undefined) {
      tenant.catalogs = dto.catalogs;
    }

    const savedTenant = await tenant.save();

    // 4. Trigger Telegram Menu Button and Webhook configuration if token changed
    if (dto.botToken && dto.botToken !== originalToken) {
      await this.telegramService.setBotMenuButton(savedTenant._id.toString(), savedTenant.botToken);
      await this.telegramService.setBotWebhook(savedTenant._id.toString(), savedTenant.botToken);
    }

    return savedTenant;
  }

  async update(id: string, updateTenantDto: UpdateTenantDto): Promise<TenantDocument> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid Tenant ID format');
    }
    const existingTenant = await this.tenantModel.findOne({ _id: id, isDeleted: { $ne: true } });
    if (!existingTenant) {
      throw new NotFoundException(`Tenant with ID "${id}" not found`);
    }

    const originalToken = existingTenant.botToken;
    
    // Assign only properties that are not undefined
    Object.keys(updateTenantDto).forEach((key) => {
      if (updateTenantDto[key] !== undefined) {
        existingTenant[key] = updateTenantDto[key];
      }
    });

    const updatedTenant = await existingTenant.save();
    
    await updatedTenant.populate(['advantages.icon', 'logo']);

    // Re-trigger setChatMenuButton and setWebhook if the token was updated
    if (updateTenantDto.botToken && updateTenantDto.botToken !== originalToken) {
      await this.telegramService.setBotMenuButton(updatedTenant._id.toString(), updatedTenant.botToken);
      await this.telegramService.setBotWebhook(updatedTenant._id.toString(), updatedTenant.botToken);
    }

    return updatedTenant;
  }

  async updateStatus(id: string, status: 'ACTIVE' | 'PAUSED' | 'EXPIRED'): Promise<TenantDocument> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid Tenant ID format');
    }
    const tenant = await this.tenantModel.findOne({ _id: id, isDeleted: { $ne: true } });
    if (!tenant) {
      throw new NotFoundException(`Tenant with ID "${id}" not found`);
    }

    tenant.subscriptionStatus = status;
    const updatedTenant = await tenant.save();

    // If Obuna faol bo'lsa, menyu knopkasini va webhookni yangilaymiz
    if (status === 'ACTIVE' && updatedTenant.botToken) {
      await this.telegramService.setBotMenuButton(updatedTenant._id.toString(), updatedTenant.botToken);
      await this.telegramService.setBotWebhook(updatedTenant._id.toString(), updatedTenant.botToken);
    }

    return updatedTenant;
  }

  async findAll(): Promise<TenantDocument[]> {
    return this.tenantModel
      .find({ isDeleted: { $ne: true } })
      .populate('advantages.icon')
      .populate('logo')
      .populate('ownerId')
      .lean()
      .exec() as any;
  }

  async findOne(id: string): Promise<TenantDocument> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid Tenant ID format');
    }
    const tenant = await this.tenantModel
      .findOne({ _id: new Types.ObjectId(id), isDeleted: { $ne: true } })
      .populate('advantages.icon')
      .populate('logo')
      .populate('ownerId')
      .lean()
      .exec();
    if (!tenant) {
      throw new NotFoundException(`Tenant with ID "${id}" not found`);
    }
    return tenant as any;
  }

  async remove(id: string): Promise<void> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid Tenant ID format');
    }
    const result = await this.tenantModel.updateOne(
      { _id: new Types.ObjectId(id), isDeleted: { $ne: true } },
      { $set: { isDeleted: true } }
    ).exec();
    if (result.matchedCount === 0) {
      throw new NotFoundException(`Tenant with ID "${id}" not found`);
    }
  }

  /**
   * Get all tenants with summary statistics for card view (Super Admin)
   * Highly optimized with batch aggregations grouped by tenantId.
   */
  async getTenantsWithStats() {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    thirtyDaysAgo.setHours(0, 0, 0, 0);

    const now = new Date();
    now.setHours(23, 59, 59, 999);

    const [tenants, orderStats, pendingStats, clientStats] = await Promise.all([
      this.tenantModel
        .find({ isDeleted: { $ne: true } })
        .select('name subscriptionStatus createdAt ownerName botUsername')
        .lean()
        .exec(),
      this.orderModel.aggregate([
        {
          $match: {
            isDeleted: { $ne: true },
            status: { $in: ['CONFIRMED', 'SHIPPING', 'DELIVERED'] },
            createdAt: { $gte: thirtyDaysAgo, $lte: now },
          },
        },
        {
          $group: {
            _id: '$tenantId',
            totalRevenue: { $sum: '$totalPrice' },
            totalOrders: { $sum: 1 },
          },
        },
      ]),
      this.orderModel.aggregate([
        {
          $match: {
            isDeleted: { $ne: true },
            status: OrderStatus.NEW,
          },
        },
        {
          $group: {
            _id: '$tenantId',
            pendingOrders: { $sum: 1 },
          },
        },
      ]),
      this.clientModel.aggregate([
        {
          $match: {
            isActive: true,
          },
        },
        {
          $group: {
            _id: '$tenantId',
            totalClients: { $sum: 1 },
          },
        },
      ]),
    ]);

    const orderStatsMap = new Map<string, { totalRevenue: number; totalOrders: number }>();
    orderStats.forEach((stat) => {
      if (stat._id) {
        orderStatsMap.set(stat._id.toString(), {
          totalRevenue: stat.totalRevenue || 0,
          totalOrders: stat.totalOrders || 0,
        });
      }
    });

    const pendingStatsMap = new Map<string, number>();
    pendingStats.forEach((stat) => {
      if (stat._id) {
        pendingStatsMap.set(stat._id.toString(), stat.pendingOrders || 0);
      }
    });

    const clientStatsMap = new Map<string, number>();
    clientStats.forEach((stat) => {
      if (stat._id) {
        clientStatsMap.set(stat._id.toString(), stat.totalClients || 0);
      }
    });

    const tenantsWithStats = tenants.map((tenant) => {
      const tenantId = tenant._id.toString();
      const oStats = orderStatsMap.get(tenantId) || { totalRevenue: 0, totalOrders: 0 };
      const pendingOrders = pendingStatsMap.get(tenantId) || 0;
      const totalClients = clientStatsMap.get(tenantId) || 0;

      return {
        id: tenantId,
        name: tenant.name,
        ownerName: tenant.ownerName,
        botUsername: tenant.botUsername,
        subscriptionStatus: tenant.subscriptionStatus,
        salesChannelMode: tenant.salesChannelMode || 'hybrid',
        createdAt: tenant.createdAt,
        stats: {
          totalRevenue: oStats.totalRevenue,
          totalOrders: oStats.totalOrders,
          totalClients,
          pendingOrders,
        },
      };
    });

    // Sort by total revenue (descending) - top performers first
    tenantsWithStats.sort((a, b) => b.stats.totalRevenue - a.stats.totalRevenue);

    // Calculate overall platform statistics
    const platformStats = {
      totalTenants: tenantsWithStats.length,
      activeTenants: tenantsWithStats.filter((t) => t.subscriptionStatus === 'ACTIVE').length,
      pausedTenants: tenantsWithStats.filter((t) => t.subscriptionStatus === 'PAUSED').length,
      expiredTenants: tenantsWithStats.filter((t) => t.subscriptionStatus === 'EXPIRED').length,
      totalRevenue: tenantsWithStats.reduce((sum, t) => sum + t.stats.totalRevenue, 0),
      totalOrders: tenantsWithStats.reduce((sum, t) => sum + t.stats.totalOrders, 0),
      totalClients: tenantsWithStats.reduce((sum, t) => sum + t.stats.totalClients, 0),
    };

    return {
      platformStats,
      tenants: tenantsWithStats,
    };
  }


  /**
   * Get detailed dashboard for a specific tenant (Super Admin view)
   */
  async getTenantDashboard(tenantId: string, from?: string, to?: string) {
    // Verify tenant exists
    const tenant = await this.findOne(tenantId);

    // Get full dashboard stats using the existing DashboardService
    const dashboardStats = await this.dashboardService.getStats(tenantId, from, to);

    return {
      tenant: {
        id: tenant._id.toString(),
        name: tenant.name,
        ownerName: tenant.ownerName,
        botUsername: tenant.botUsername,
        subscriptionStatus: tenant.subscriptionStatus,
        salesChannelMode: tenant.salesChannelMode || 'hybrid',
        createdAt: tenant.createdAt,
      },
      dashboard: dashboardStats,
    };
  }

  async getActiveRate(tenantId: string): Promise<number> {
    const tenant = await this.tenantModel.findById(tenantId).exec();
    if (!tenant || tenant.currency === 'UZS') {
      return 1;
    }
    const latestRate = await this.currencyRateModel
      .findOne({ tenantId: new Types.ObjectId(tenantId) })
      .sort({ createdAt: -1 })
      .exec();
    return latestRate ? latestRate.rate : 1;
  }

  async createCurrencyRate(tenantId: string, rate: number): Promise<CurrencyRateDocument> {
    if (rate <= 0) {
      throw new BadRequestException('Kurs 0 dan katta bo\'lishi shart');
    }
    const tenant = await this.tenantModel.findById(tenantId).exec();
    if (!tenant) {
      throw new NotFoundException('Tenant topilmadi');
    }
    if (tenant.currency !== 'USD') {
      throw new BadRequestException('Faqat dollar valyutasidagi do\'konlar uchun kurs kiritish mumkin');
    }
    const newRate = new this.currencyRateModel({
      tenantId: new Types.ObjectId(tenantId),
      rate,
    });
    return newRate.save();
  }

  async getCurrencyRateHistory(tenantId: string): Promise<CurrencyRateDocument[]> {
    return this.currencyRateModel
      .find({ tenantId: new Types.ObjectId(tenantId) })
      .sort({ createdAt: -1 })
      .exec();
  }

  /**
   * Syncs Telegram Group by refreshing webhook and discovering group from pending updates or verifying existing group.
   */
  async syncTelegramGroup(tenantId: string) {
    const tenant = await this.tenantModel.findOne({ _id: tenantId, isDeleted: { $ne: true } });
    if (!tenant) {
      throw new NotFoundException('Do\'kon topilmadi');
    }
    if (!tenant.botToken) {
      throw new BadRequestException('Bot token kiritilmagan');
    }

    // 1. Check Bot validity with Telegram
    const botInfo = await this.telegramService.getMe(tenant.botToken);
    if (!botInfo.ok) {
      throw new BadRequestException(`Bot token noto'g'ri yoki yaroqsiz: ${botInfo.description || 'Noma\'lum xatolik'}`);
    }

    // Save botUsername if available
    if (botInfo.result?.username && tenant.botUsername !== botInfo.result.username) {
      tenant.botUsername = botInfo.result.username;
    }

    // 2. Refresh webhook & menu button
    await this.telegramService.setBotMenuButton(tenant._id.toString(), tenant.botToken);
    await this.telegramService.setBotWebhook(tenant._id.toString(), tenant.botToken);

    // 3. If telegramGroupId is already set (valid group ID is always negative)
    if (tenant.telegramGroupId && tenant.telegramGroupId < 0) {
      const chatInfo = await this.telegramService.getChat(tenant.botToken, tenant.telegramGroupId);
      if (chatInfo.ok && chatInfo.result?.title) {
        tenant.telegramGroupTitle = chatInfo.result.title;
      }
      await tenant.save();

      const syncMsg = `🔄 <b>Guruh sinxronizatsiya qilindi!</b>\n\nUshbu guruh <b>${tenant.name}</b> do'koni bilan muvaffaqiyatli bog'langan.`;
      await this.telegramService.sendOrderNotification(tenant.botToken, tenant.telegramGroupId, syncMsg);

      return {
        ok: true,
        connected: true,
        telegramGroupId: tenant.telegramGroupId,
        telegramGroupTitle: tenant.telegramGroupTitle,
        botUsername: tenant.botUsername,
        message: `Guruh (${tenant.telegramGroupTitle || tenant.telegramGroupId}) muvaffaqiyatli sinxronizatsiya qilindi.`,
      };
    } else if (tenant.telegramGroupId && tenant.telegramGroupId > 0) {
      // If it was wrongly set to a positive number (private chat ID), move to ownerChatId if empty and clear group
      if (!tenant.ownerChatId) {
        tenant.ownerChatId = tenant.telegramGroupId;
      }
      tenant.telegramGroupId = null as any;
      tenant.telegramGroupTitle = null as any;
      await tenant.save();
    }

    // 4. If telegramGroupId is not set yet, attempt to discover from pending updates
    const discovered = await this.telegramService.discoverGroupFromUpdates(tenant._id.toString(), tenant.botToken);
    if (discovered && discovered.id < 0) {
      tenant.telegramGroupId = discovered.id;
      tenant.telegramGroupTitle = discovered.title;
      await tenant.save();

      const welcomeMsg = `✅ <b>Guruh muvaffaqiyatli bog'landi!</b>\n\nUshbu guruh <b>${tenant.name}</b> do'koniga biriktirildi. Yangi buyurtmalar to'g'ridan-to'g'ri shu yerga yuboriladi.`;
      await this.telegramService.sendOrderNotification(tenant.botToken, discovered.id, welcomeMsg);

      return {
        ok: true,
        connected: true,
        telegramGroupId: tenant.telegramGroupId,
        telegramGroupTitle: tenant.telegramGroupTitle,
        botUsername: tenant.botUsername,
        message: `Guruh muvaffaqiyatli aniqlandi va ulandi: ${discovered.title} (${discovered.id})`,
      };
    }

    await tenant.save();

    return {
      ok: true,
      connected: false,
      telegramGroupId: null,
      telegramGroupTitle: null,
      botUsername: tenant.botUsername,
      message: "Webhook yangilandi. Guruhni ulash uchun, botni guruhga Admin qilib qo'shing yoki guruhda /connect buyrug'ini yuboring.",
    };
  }

  /**
   * Unlinks the connected Telegram group from the tenant.
   */
  async unlinkTelegramGroup(tenantId: string) {
    const tenant = await this.tenantModel.findOne({ _id: tenantId, isDeleted: { $ne: true } });
    if (!tenant) {
      throw new NotFoundException('Do\'kon topilmadi');
    }
    tenant.telegramGroupId = null as any;
    tenant.telegramGroupTitle = null as any;
    await tenant.save();

    return {
      ok: true,
      message: 'Telegram guruh muvaffaqiyatli uzildi',
    };
  }

  /**
   * Tests sending a notification to the group and/or owner chat.
   */
  async testTelegramNotification(tenantId: string) {
    const tenant = await this.tenantModel.findOne({ _id: tenantId, isDeleted: { $ne: true } });
    if (!tenant) {
      throw new NotFoundException('Do\'kon topilmadi');
    }
    if (!tenant.botToken) {
      throw new BadRequestException('Bot token mavjud emas');
    }
    if (!tenant.telegramGroupId && !tenant.ownerChatId) {
      throw new BadRequestException('Hech qanday Telegram guruh yoki egasining Chat ID si ulanmagan');
    }

    const results: any = {};
    const testMsg = `🧪 <b>Test Bildirishnomasi</b>\n\n<b>${tenant.name}</b> do'koni bot xabarnomasi tizimi soz va to'g'ri ishlamoqda! ✅`;

    if (tenant.telegramGroupId && tenant.telegramGroupId < 0) {
      const success = await this.telegramService.sendOrderNotification(tenant.botToken, tenant.telegramGroupId, testMsg);
      results.group = {
        chatId: tenant.telegramGroupId,
        title: tenant.telegramGroupTitle,
        sent: success,
      };
    }

    if (tenant.ownerChatId) {
      const success = await this.telegramService.sendOrderNotification(tenant.botToken, Number(tenant.ownerChatId), testMsg);
      results.ownerChat = {
        chatId: tenant.ownerChatId,
        sent: success,
      };
    }

    return {
      ok: true,
      results,
      message: 'Test bildirishnomasi yuborildi',
    };
  }

  async updateSalesChannel(id: string, salesChannelMode: 'pos_only' | 'online_only' | 'hybrid'): Promise<TenantDocument> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid Tenant ID format');
    }
    const tenant = await this.tenantModel.findOneAndUpdate(
      { _id: id, isDeleted: { $ne: true } },
      { $set: { salesChannelMode } },
      { new: true },
    );
    if (!tenant) {
      throw new NotFoundException(`Tenant with ID "${id}" not found`);
    }
    return tenant;
  }
}
