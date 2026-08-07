import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Tenant, TenantDocument } from './schemas/tenant.schema';
import { User, UserDocument } from '../../user/user.model';
import { CreateTenantDto, CreateTenantWithAdminDto, UpdateTenantDto } from './dto/create-tenant.dto';
import { TelegramService } from '../telegram/telegram.service';
import { genSalt, hash } from 'bcryptjs';
import { Order, OrderDocument, OrderStatus } from '../order/schemas/order.schema';
import { Client, ClientDocument } from '../client/schemas/client.schema';
import { DashboardService } from '../dashboard/dashboard.service';

@Injectable()
export class TenantService {
  constructor(
    @InjectModel(Tenant.name) private readonly tenantModel: Model<TenantDocument>,
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @InjectModel(Order.name) private readonly orderModel: Model<OrderDocument>,
    @InjectModel(Client.name) private readonly clientModel: Model<ClientDocument>,
    private readonly telegramService: TelegramService,
    private readonly dashboardService: DashboardService,
  ) {}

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

    // Trigger Telegram Menu Button update automatically
    if (savedTenant.botToken) {
      await this.telegramService.setBotMenuButton(savedTenant._id.toString(), savedTenant.botToken);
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
      botToken: dto.botToken,
      botUsername: dto.botUsername || null,
      ownerChatId: dto.ownerChatId || null,
      subscriptionStatus: 'ACTIVE',
    });

    const savedTenant = await tenant.save();

    // 5. Link tenant ID to the User
    newUser.tenantId = savedTenant._id as Types.ObjectId;
    await newUser.save();

    // 6. Trigger Telegram Menu Button configuration
    if (savedTenant.botToken) {
      await this.telegramService.setBotMenuButton(savedTenant._id.toString(), savedTenant.botToken);
    }

    return savedTenant;
  }

  async update(id: string, updateTenantDto: UpdateTenantDto): Promise<TenantDocument> {
    const existingTenant = await this.tenantModel.findOne({ _id: id, isDeleted: { $ne: true } });
    if (!existingTenant) {
      throw new NotFoundException(`Tenant with ID "${id}" not found`);
    }

    const originalToken = existingTenant.botToken;
    Object.assign(existingTenant, updateTenantDto);
    const updatedTenant = await existingTenant.save();
    
    if (updatedTenant.advantages && updatedTenant.advantages.length > 0) {
      await updatedTenant.populate('advantages.icon');
    }

    // Re-trigger setChatMenuButton if the token was updated
    if (updateTenantDto.botToken && updateTenantDto.botToken !== originalToken) {
      await this.telegramService.setBotMenuButton(updatedTenant._id.toString(), updatedTenant.botToken);
    }

    return updatedTenant;
  }

  async updateStatus(id: string, status: 'ACTIVE' | 'PAUSED' | 'EXPIRED'): Promise<TenantDocument> {
    const tenant = await this.tenantModel.findOne({ _id: id, isDeleted: { $ne: true } });
    if (!tenant) {
      throw new NotFoundException(`Tenant with ID "${id}" not found`);
    }

    tenant.subscriptionStatus = status;
    const updatedTenant = await tenant.save();

    // If Obuna faol bo'lsa, menyu knopkasini yangilaymiz
    if (status === 'ACTIVE' && updatedTenant.botToken) {
      await this.telegramService.setBotMenuButton(updatedTenant._id.toString(), updatedTenant.botToken);
    }

    return updatedTenant;
  }

  async findAll(): Promise<TenantDocument[]> {
    return this.tenantModel.find({ isDeleted: { $ne: true } }).populate('advantages.icon').exec();
  }

  async findOne(id: string): Promise<TenantDocument> {
    const tenant = await this.tenantModel.findOne({ _id: id, isDeleted: { $ne: true } }).populate('advantages.icon').exec();
    if (!tenant) {
      throw new NotFoundException(`Tenant with ID "${id}" not found`);
    }
    return tenant;
  }

  async remove(id: string): Promise<void> {
    const result = await this.tenantModel.updateOne(
      { _id: id, isDeleted: { $ne: true } },
      { $set: { isDeleted: true } }
    ).exec();
    if (result.matchedCount === 0) {
      throw new NotFoundException(`Tenant with ID "${id}" not found`);
    }
  }

  /**
   * Get all tenants with summary statistics for card view (Super Admin)
   */
  async getTenantsWithStats() {
    const tenants = await this.tenantModel
      .find({ isDeleted: { $ne: true } })
      .select('name subscriptionStatus createdAt ownerName botUsername')
      .lean()
      .exec();

    const tenantsWithStats = await Promise.all(
      tenants.map(async (tenant) => {
        const tenantId = tenant._id.toString();
        const tenantObjectId = new Types.ObjectId(tenantId);

        // Get 30-day stats for the card
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        thirtyDaysAgo.setHours(0, 0, 0, 0);

        const now = new Date();
        now.setHours(23, 59, 59, 999);

        // Total Revenue (last 30 days)
        const revenueResult = await this.orderModel.aggregate([
          {
            $match: {
              tenantId: tenantObjectId,
              isDeleted: { $ne: true },
              status: { $in: ['CONFIRMED', 'SHIPPING', 'DELIVERED'] },
              createdAt: { $gte: thirtyDaysAgo, $lte: now },
            },
          },
          {
            $group: {
              _id: null,
              totalRevenue: { $sum: '$totalPrice' },
            },
          },
        ]);
        const totalRevenue = revenueResult[0]?.totalRevenue || 0;

        // Total Orders (last 30 days)
        const totalOrders = await this.orderModel.countDocuments({
          tenantId: tenantObjectId,
          isDeleted: { $ne: true },
          createdAt: { $gte: thirtyDaysAgo, $lte: now },
        });

        // Total Active Clients
        const totalClients = await this.clientModel.countDocuments({
          tenantId: tenantObjectId,
          isActive: true,
        });

        // Pending Orders
        const pendingOrders = await this.orderModel.countDocuments({
          tenantId: tenantObjectId,
          status: OrderStatus.NEW,
          isDeleted: { $ne: true },
        });

        return {
          id: tenantId,
          name: tenant.name,
          ownerName: tenant.ownerName,
          botUsername: tenant.botUsername,
          subscriptionStatus: tenant.subscriptionStatus,
          createdAt: tenant.createdAt,
          stats: {
            totalRevenue,
            totalOrders,
            totalClients,
            pendingOrders,
          },
        };
      })
    );

    // Sort by total revenue (descending) - top performers first
    tenantsWithStats.sort((a, b) => b.stats.totalRevenue - a.stats.totalRevenue);

    // Calculate overall platform statistics
    const platformStats = {
      totalTenants: tenantsWithStats.length,
      activeTenants: tenantsWithStats.filter(t => t.subscriptionStatus === 'ACTIVE').length,
      pausedTenants: tenantsWithStats.filter(t => t.subscriptionStatus === 'PAUSED').length,
      expiredTenants: tenantsWithStats.filter(t => t.subscriptionStatus === 'EXPIRED').length,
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
        createdAt: tenant.createdAt,
      },
      dashboard: dashboardStats,
    };
  }
}
