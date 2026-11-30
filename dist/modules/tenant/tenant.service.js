"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var TenantService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TenantService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const tenant_schema_1 = require("./schemas/tenant.schema");
const user_model_1 = require("../../user/user.model");
const telegram_service_1 = require("../telegram/telegram.service");
const bcryptjs_1 = require("bcryptjs");
const order_schema_1 = require("../order/schemas/order.schema");
const client_schema_1 = require("../client/schemas/client.schema");
const dashboard_service_1 = require("../dashboard/dashboard.service");
const currency_rate_schema_1 = require("./schemas/currency-rate.schema");
let TenantService = TenantService_1 = class TenantService {
    constructor(tenantModel, userModel, orderModel, clientModel, currencyRateModel, telegramService, dashboardService) {
        this.tenantModel = tenantModel;
        this.userModel = userModel;
        this.orderModel = orderModel;
        this.clientModel = clientModel;
        this.currencyRateModel = currencyRateModel;
        this.telegramService = telegramService;
        this.dashboardService = dashboardService;
        this.logger = new common_1.Logger(TenantService_1.name);
    }
    async onApplicationBootstrap() {
        void this.syncWebhooksInBackground();
    }
    async syncWebhooksInBackground() {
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
        }
        catch (err) {
            this.logger.error('Error auto-syncing Telegram webhooks on startup:', err);
        }
    }
    async create(createTenantDto) {
        const user = await this.userModel.findOne({ _id: createTenantDto.ownerId, isDeleted: { $ne: true } });
        if (!user) {
            throw new common_1.NotFoundException(`User with ID "${createTenantDto.ownerId}" not found`);
        }
        const tenant = new this.tenantModel(createTenantDto);
        const savedTenant = await tenant.save();
        user.tenantId = savedTenant._id;
        await user.save();
        if (savedTenant.botToken) {
            await this.telegramService.setBotMenuButton(savedTenant._id.toString(), savedTenant.botToken);
            await this.telegramService.setBotWebhook(savedTenant._id.toString(), savedTenant.botToken);
        }
        return savedTenant;
    }
    async createWithAdmin(dto) {
        const existingUser = await this.userModel.findOne({ email: dto.email });
        if (existingUser) {
            throw new common_1.BadRequestException("Bu email bilan foydalanuvchi allaqachon ro'yxatdan o'tgan");
        }
        if (dto.username) {
            const existingUsername = await this.userModel.findOne({ username: dto.username.toLowerCase() });
            if (existingUsername) {
                throw new common_1.BadRequestException("Bu username bilan foydalanuvchi allaqachon ro'yxatdan o'tgan");
            }
        }
        const salt = await (0, bcryptjs_1.genSalt)(10);
        const passwordHash = await (0, bcryptjs_1.hash)(dto.password || '123456', salt);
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
        newUser.tenantId = savedTenant._id;
        await newUser.save();
        if (savedTenant.botToken) {
            await this.telegramService.setBotMenuButton(savedTenant._id.toString(), savedTenant.botToken);
            await this.telegramService.setBotWebhook(savedTenant._id.toString(), savedTenant.botToken);
        }
        return savedTenant;
    }
    async updateWithAdmin(id, dto) {
        if (!mongoose_2.Types.ObjectId.isValid(id)) {
            throw new common_1.BadRequestException('Invalid Tenant ID format');
        }
        const tenant = await this.tenantModel.findOne({ _id: id, isDeleted: { $ne: true } });
        if (!tenant) {
            throw new common_1.NotFoundException(`Tenant with ID "${id}" not found`);
        }
        const user = await this.userModel.findOne({ _id: tenant.ownerId, isDeleted: { $ne: true } });
        if (!user) {
            throw new common_1.NotFoundException(`Owner user not found`);
        }
        if (dto.email !== undefined) {
            const existingUser = await this.userModel.findOne({ email: dto.email, _id: { $ne: user._id } });
            if (existingUser) {
                throw new common_1.BadRequestException("Bu email bilan foydalanuvchi allaqachon ro'yxatdan o'tgan");
            }
            user.email = dto.email;
        }
        if (dto.username !== undefined) {
            if (dto.username) {
                const existingUsername = await this.userModel.findOne({ username: dto.username.toLowerCase(), _id: { $ne: user._id } });
                if (existingUsername) {
                    throw new common_1.BadRequestException("Bu username bilan foydalanuvchi allaqachon ro'yxatdan o'tgan");
                }
                user.username = dto.username.toLowerCase();
            }
            else {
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
        if (dto.password) {
            if (dto.password.length < 6) {
                throw new common_1.BadRequestException("Parol kamida 6 ta belgidan iborat bo'lishi kerak");
            }
            const salt = await (0, bcryptjs_1.genSalt)(10);
            const passwordHash = await (0, bcryptjs_1.hash)(dto.password, salt);
            user.password = passwordHash;
        }
        await user.save();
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
        if (dto.botToken && dto.botToken !== originalToken) {
            await this.telegramService.setBotMenuButton(savedTenant._id.toString(), savedTenant.botToken);
            await this.telegramService.setBotWebhook(savedTenant._id.toString(), savedTenant.botToken);
        }
        return savedTenant;
    }
    async update(id, updateTenantDto) {
        if (!mongoose_2.Types.ObjectId.isValid(id)) {
            throw new common_1.BadRequestException('Invalid Tenant ID format');
        }
        const existingTenant = await this.tenantModel.findOne({ _id: id, isDeleted: { $ne: true } });
        if (!existingTenant) {
            throw new common_1.NotFoundException(`Tenant with ID "${id}" not found`);
        }
        const originalToken = existingTenant.botToken;
        Object.keys(updateTenantDto).forEach((key) => {
            if (updateTenantDto[key] !== undefined) {
                existingTenant[key] = updateTenantDto[key];
            }
        });
        const updatedTenant = await existingTenant.save();
        await updatedTenant.populate(['advantages.icon', 'logo']);
        if (updateTenantDto.botToken && updateTenantDto.botToken !== originalToken) {
            await this.telegramService.setBotMenuButton(updatedTenant._id.toString(), updatedTenant.botToken);
            await this.telegramService.setBotWebhook(updatedTenant._id.toString(), updatedTenant.botToken);
        }
        return updatedTenant;
    }
    async updateStatus(id, status) {
        if (!mongoose_2.Types.ObjectId.isValid(id)) {
            throw new common_1.BadRequestException('Invalid Tenant ID format');
        }
        const tenant = await this.tenantModel.findOne({ _id: id, isDeleted: { $ne: true } });
        if (!tenant) {
            throw new common_1.NotFoundException(`Tenant with ID "${id}" not found`);
        }
        tenant.subscriptionStatus = status;
        const updatedTenant = await tenant.save();
        if (status === 'ACTIVE' && updatedTenant.botToken) {
            await this.telegramService.setBotMenuButton(updatedTenant._id.toString(), updatedTenant.botToken);
            await this.telegramService.setBotWebhook(updatedTenant._id.toString(), updatedTenant.botToken);
        }
        return updatedTenant;
    }
    async findAll() {
        return this.tenantModel
            .find({ isDeleted: { $ne: true } })
            .populate('advantages.icon')
            .populate('logo')
            .populate('ownerId')
            .lean()
            .exec();
    }
    async findOne(id) {
        if (!mongoose_2.Types.ObjectId.isValid(id)) {
            throw new common_1.BadRequestException('Invalid Tenant ID format');
        }
        const tenant = await this.tenantModel
            .findOne({ _id: new mongoose_2.Types.ObjectId(id), isDeleted: { $ne: true } })
            .populate('advantages.icon')
            .populate('logo')
            .populate('ownerId')
            .lean()
            .exec();
        if (!tenant) {
            throw new common_1.NotFoundException(`Tenant with ID "${id}" not found`);
        }
        return tenant;
    }
    async remove(id) {
        if (!mongoose_2.Types.ObjectId.isValid(id)) {
            throw new common_1.BadRequestException('Invalid Tenant ID format');
        }
        const result = await this.tenantModel.updateOne({ _id: new mongoose_2.Types.ObjectId(id), isDeleted: { $ne: true } }, { $set: { isDeleted: true } }).exec();
        if (result.matchedCount === 0) {
            throw new common_1.NotFoundException(`Tenant with ID "${id}" not found`);
        }
    }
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
                        status: order_schema_1.OrderStatus.NEW,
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
        const orderStatsMap = new Map();
        orderStats.forEach((stat) => {
            if (stat._id) {
                orderStatsMap.set(stat._id.toString(), {
                    totalRevenue: stat.totalRevenue || 0,
                    totalOrders: stat.totalOrders || 0,
                });
            }
        });
        const pendingStatsMap = new Map();
        pendingStats.forEach((stat) => {
            if (stat._id) {
                pendingStatsMap.set(stat._id.toString(), stat.pendingOrders || 0);
            }
        });
        const clientStatsMap = new Map();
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
        tenantsWithStats.sort((a, b) => b.stats.totalRevenue - a.stats.totalRevenue);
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
    async getTenantDashboard(tenantId, from, to) {
        const tenant = await this.findOne(tenantId);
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
    async getActiveRate(tenantId) {
        const tenant = await this.tenantModel.findById(tenantId).exec();
        if (!tenant || tenant.currency === 'UZS') {
            return 1;
        }
        const latestRate = await this.currencyRateModel
            .findOne({ tenantId: new mongoose_2.Types.ObjectId(tenantId) })
            .sort({ createdAt: -1 })
            .exec();
        return latestRate ? latestRate.rate : 1;
    }
    async createCurrencyRate(tenantId, rate) {
        if (rate <= 0) {
            throw new common_1.BadRequestException('Kurs 0 dan katta bo\'lishi shart');
        }
        const tenant = await this.tenantModel.findById(tenantId).exec();
        if (!tenant) {
            throw new common_1.NotFoundException('Tenant topilmadi');
        }
        if (tenant.currency !== 'USD') {
            throw new common_1.BadRequestException('Faqat dollar valyutasidagi do\'konlar uchun kurs kiritish mumkin');
        }
        const newRate = new this.currencyRateModel({
            tenantId: new mongoose_2.Types.ObjectId(tenantId),
            rate,
        });
        return newRate.save();
    }
    async getCurrencyRateHistory(tenantId) {
        return this.currencyRateModel
            .find({ tenantId: new mongoose_2.Types.ObjectId(tenantId) })
            .sort({ createdAt: -1 })
            .exec();
    }
    async syncTelegramGroup(tenantId) {
        const tenant = await this.tenantModel.findOne({ _id: tenantId, isDeleted: { $ne: true } });
        if (!tenant) {
            throw new common_1.NotFoundException('Do\'kon topilmadi');
        }
        if (!tenant.botToken) {
            throw new common_1.BadRequestException('Bot token kiritilmagan');
        }
        const botInfo = await this.telegramService.getMe(tenant.botToken);
        if (!botInfo.ok) {
            throw new common_1.BadRequestException(`Bot token noto'g'ri yoki yaroqsiz: ${botInfo.description || 'Noma\'lum xatolik'}`);
        }
        if (botInfo.result?.username && tenant.botUsername !== botInfo.result.username) {
            tenant.botUsername = botInfo.result.username;
        }
        await this.telegramService.setBotMenuButton(tenant._id.toString(), tenant.botToken);
        await this.telegramService.setBotWebhook(tenant._id.toString(), tenant.botToken);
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
        }
        else if (tenant.telegramGroupId && tenant.telegramGroupId > 0) {
            if (!tenant.ownerChatId) {
                tenant.ownerChatId = tenant.telegramGroupId;
            }
            tenant.telegramGroupId = null;
            tenant.telegramGroupTitle = null;
            await tenant.save();
        }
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
    async unlinkTelegramGroup(tenantId) {
        const tenant = await this.tenantModel.findOne({ _id: tenantId, isDeleted: { $ne: true } });
        if (!tenant) {
            throw new common_1.NotFoundException('Do\'kon topilmadi');
        }
        tenant.telegramGroupId = null;
        tenant.telegramGroupTitle = null;
        await tenant.save();
        return {
            ok: true,
            message: 'Telegram guruh muvaffaqiyatli uzildi',
        };
    }
    async testTelegramNotification(tenantId) {
        const tenant = await this.tenantModel.findOne({ _id: tenantId, isDeleted: { $ne: true } });
        if (!tenant) {
            throw new common_1.NotFoundException('Do\'kon topilmadi');
        }
        if (!tenant.botToken) {
            throw new common_1.BadRequestException('Bot token mavjud emas');
        }
        if (!tenant.telegramGroupId && !tenant.ownerChatId) {
            throw new common_1.BadRequestException('Hech qanday Telegram guruh yoki egasining Chat ID si ulanmagan');
        }
        const results = {};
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
    async updateSalesChannel(id, salesChannelMode) {
        if (!mongoose_2.Types.ObjectId.isValid(id)) {
            throw new common_1.BadRequestException('Invalid Tenant ID format');
        }
        const tenant = await this.tenantModel.findOneAndUpdate({ _id: id, isDeleted: { $ne: true } }, { $set: { salesChannelMode } }, { new: true });
        if (!tenant) {
            throw new common_1.NotFoundException(`Tenant with ID "${id}" not found`);
        }
        return tenant;
    }
};
exports.TenantService = TenantService;
exports.TenantService = TenantService = TenantService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(tenant_schema_1.Tenant.name)),
    __param(1, (0, mongoose_1.InjectModel)(user_model_1.User.name)),
    __param(2, (0, mongoose_1.InjectModel)(order_schema_1.Order.name)),
    __param(3, (0, mongoose_1.InjectModel)(client_schema_1.Client.name)),
    __param(4, (0, mongoose_1.InjectModel)(currency_rate_schema_1.CurrencyRate.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        telegram_service_1.TelegramService,
        dashboard_service_1.DashboardService])
], TenantService);
//# sourceMappingURL=tenant.service.js.map