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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClientService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const client_schema_1 = require("./schemas/client.schema");
const bot_session_schema_1 = require("./schemas/bot-session.schema");
const telegram_service_1 = require("../telegram/telegram.service");
const tenant_schema_1 = require("../tenant/schemas/tenant.schema");
const bcryptjs_1 = require("bcryptjs");
const jwt_1 = require("@nestjs/jwt");
let ClientService = class ClientService {
    constructor(clientModel, botSessionModel, productModel, tenantModel, telegramService, jwtService) {
        this.clientModel = clientModel;
        this.botSessionModel = botSessionModel;
        this.productModel = productModel;
        this.tenantModel = tenantModel;
        this.telegramService = telegramService;
        this.jwtService = jwtService;
    }
    getTelegramIdFromInitData(initData, botToken) {
        try {
            const isValid = this.telegramService.validateInitData(initData, botToken);
            if (!isValid)
                return null;
            const params = new URLSearchParams(initData);
            const userStr = params.get('user');
            if (!userStr)
                return null;
            const userObj = JSON.parse(userStr);
            return userObj.id ? Number(userObj.id) : null;
        }
        catch {
            return null;
        }
    }
    async register(dto) {
        const { tenantId, phone, password, fullName, initData } = dto;
        let telegramId = null;
        if (initData) {
            const tenant = await this.tenantModel.findOne({ _id: new mongoose_2.Types.ObjectId(tenantId), isDeleted: { $ne: true } });
            if (!tenant) {
                throw new common_1.BadRequestException('Do\'kon topilmadi');
            }
            if (!tenant.botToken) {
                throw new common_1.BadRequestException('Do\'kon bot tokeni topilmadi');
            }
            telegramId = this.getTelegramIdFromInitData(initData, tenant.botToken);
            if (!telegramId) {
                throw new common_1.BadRequestException('Telegram ma\'lumotlari haqiqiy emas yoki muddati o\'tgan');
            }
        }
        const existingByPhone = await this.clientModel.findOne({
            tenantId: new mongoose_2.Types.ObjectId(tenantId),
            phone,
            isActive: true,
        });
        if (existingByPhone) {
            throw new common_1.BadRequestException('Bu telefon raqamli mijoz allaqachon ro\'yxatdan o\'tgan');
        }
        const salt = await (0, bcryptjs_1.genSalt)(10);
        const passwordHash = await (0, bcryptjs_1.hash)(password, salt);
        let client;
        if (telegramId) {
            const inactiveClient = await this.clientModel.findOne({
                tenantId: new mongoose_2.Types.ObjectId(tenantId),
                telegramId,
            });
            if (inactiveClient) {
                inactiveClient.phone = phone;
                inactiveClient.password = passwordHash;
                inactiveClient.fullName = fullName;
                inactiveClient.isActive = true;
                client = await inactiveClient.save();
            }
            else {
                client = new this.clientModel({
                    tenantId: new mongoose_2.Types.ObjectId(tenantId),
                    telegramId,
                    phone,
                    password: passwordHash,
                    fullName,
                    isActive: true,
                });
                await client.save();
            }
        }
        else {
            client = new this.clientModel({
                tenantId: new mongoose_2.Types.ObjectId(tenantId),
                phone,
                password: passwordHash,
                fullName,
                isActive: true,
            });
            await client.save();
        }
        const token = this.generateToken(client);
        return { token, client };
    }
    async login(dto) {
        const { tenantId, phone, password } = dto;
        const client = await this.clientModel.findOne({
            tenantId: new mongoose_2.Types.ObjectId(tenantId),
            phone,
            isActive: true,
        });
        if (!client) {
            throw new common_1.UnauthorizedException('Telefon raqam yoki parol noto\'g\'ri');
        }
        if (client.isBlocked) {
            throw new common_1.UnauthorizedException('Sizning profilingiz bloklangan');
        }
        const isMatch = await (0, bcryptjs_1.compare)(password, client.password || '');
        if (!isMatch) {
            throw new common_1.UnauthorizedException('Telefon raqam yoki parol noto\'g\'ri');
        }
        const token = this.generateToken(client);
        return { token, client };
    }
    generateToken(client) {
        return this.jwtService.sign({
            clientId: client._id.toString(),
            tenantId: client.tenantId.toString(),
            phone: client.phone,
            role: 'CLIENT',
        });
    }
    async getProfile(clientId) {
        const client = await this.clientModel.findById(clientId);
        if (!client) {
            throw new common_1.NotFoundException('Mijoz topilmadi');
        }
        return client;
    }
    async updateProfile(clientId, dto) {
        const client = await this.clientModel.findById(clientId);
        if (!client) {
            throw new common_1.NotFoundException('Mijoz topilmadi');
        }
        if (dto.phone && dto.phone !== client.phone) {
            const existingPhone = await this.clientModel.findOne({
                tenantId: client.tenantId,
                phone: dto.phone,
                isActive: true,
            });
            if (existingPhone) {
                throw new common_1.BadRequestException('Bu telefon raqami allaqachon boshqa mijoz tomonidan ishlatilmoqda');
            }
        }
        Object.keys(dto).forEach((key) => {
            if (dto[key] !== undefined) {
                client[key] = dto[key];
            }
        });
        return client.save();
    }
    async changePassword(clientId, dto) {
        const client = await this.clientModel.findById(clientId);
        if (!client) {
            throw new common_1.NotFoundException('Mijoz topilmadi');
        }
        const isMatch = await (0, bcryptjs_1.compare)(dto.oldPassword, client.password);
        if (!isMatch) {
            throw new common_1.BadRequestException('Eski parol noto\'g\'ri kiritildi');
        }
        const salt = await (0, bcryptjs_1.genSalt)(10);
        client.password = await (0, bcryptjs_1.hash)(dto.newPassword, salt);
        await client.save();
    }
    async toggleFavorite(clientId, productId) {
        const client = await this.clientModel.findById(clientId);
        if (!client) {
            throw new common_1.NotFoundException('Mijoz topilmadi');
        }
        const productExists = await this.productModel.exists({ _id: productId });
        if (!productExists) {
            throw new common_1.NotFoundException('Mahsulot topilmadi');
        }
        const prodId = new mongoose_2.Types.ObjectId(productId);
        const index = client.favorites.findIndex((id) => id.toString() === productId);
        if (index > -1) {
            client.favorites.splice(index, 1);
        }
        else {
            client.favorites.push(prodId);
        }
        return client.save();
    }
    async getFavorites(clientId) {
        const client = await this.clientModel.findById(clientId).populate({
            path: 'favorites',
            populate: { path: 'imageIds', model: 'File' },
        });
        if (!client) {
            throw new common_1.NotFoundException('Mijoz topilmadi');
        }
        return client.favorites;
    }
    async findOrCreateFromTelegramStart(tenantId, telegramId) {
        const tId = new mongoose_2.Types.ObjectId(tenantId);
        let client = await this.clientModel.findOne({ tenantId: tId, telegramId });
        if (!client) {
            client = new this.clientModel({
                tenantId: tId,
                telegramId,
                isActive: false,
                isBlocked: false,
            });
            await client.save();
        }
        return client;
    }
    async findAllByTenant(tenantId) {
        if (!mongoose_2.Types.ObjectId.isValid(tenantId)) {
            throw new common_1.BadRequestException('Invalid tenant ID');
        }
        return this.clientModel
            .find({ tenantId: new mongoose_2.Types.ObjectId(tenantId), isActive: true, isDeleted: { $ne: true } })
            .sort({ createdAt: -1 })
            .lean()
            .exec();
    }
    async findOneByTenant(tenantId, clientId) {
        if (!mongoose_2.Types.ObjectId.isValid(tenantId) || !mongoose_2.Types.ObjectId.isValid(clientId)) {
            throw new common_1.BadRequestException('Invalid ID format');
        }
        const client = await this.clientModel
            .findOne({
            _id: new mongoose_2.Types.ObjectId(clientId),
            tenantId: new mongoose_2.Types.ObjectId(tenantId),
            isDeleted: { $ne: true },
        })
            .populate('favorites')
            .lean()
            .exec();
        if (!client) {
            throw new common_1.NotFoundException('Mijoz topilmadi');
        }
        return client;
    }
    async toggleBlock(tenantId, clientId, isBlocked) {
        const client = await this.clientModel.findOne({
            _id: new mongoose_2.Types.ObjectId(clientId),
            tenantId: new mongoose_2.Types.ObjectId(tenantId),
        });
        if (!client) {
            throw new common_1.NotFoundException('Mijoz topilmadi');
        }
        client.isBlocked = isBlocked;
        return client.save();
    }
    async forgotPassword(dto) {
        const { tenantId, phone } = dto;
        const client = await this.clientModel.findOne({
            tenantId: new mongoose_2.Types.ObjectId(tenantId),
            phone,
            isActive: true,
        });
        if (!client) {
            throw new common_1.NotFoundException('Bu telefon raqamli mijoz topilmadi');
        }
        if (!client.telegramId) {
            const tenant = await this.tenantModel.findOne({ _id: new mongoose_2.Types.ObjectId(tenantId), isDeleted: { $ne: true } });
            if (!tenant || !tenant.botToken) {
                throw new common_1.BadRequestException('Do\'kon bot sozlamalari topilmadi');
            }
            let botUsername = tenant.botUsername || '';
            if (!botUsername) {
                try {
                    const response = await fetch(`https://api.telegram.org/bot${tenant.botToken}/getMe`);
                    const data = await response.json();
                    if (data.ok && data.result?.username) {
                        botUsername = data.result.username;
                        tenant.botUsername = botUsername;
                        await tenant.save();
                    }
                }
                catch (error) {
                }
            }
            botUsername = botUsername.replace('@', '');
            const link = `https://t.me/${botUsername}?start=reset`;
            throw new common_1.BadRequestException({
                code: 'TELEGRAM_NOT_LINKED',
                message: 'Profilingiz Telegram bot bilan bog\'lanmagan. Parolni tiklash uchun botimizga kirib, start tugmasini bosing.',
                link,
            });
        }
        const tenant = await this.tenantModel.findOne({ _id: new mongoose_2.Types.ObjectId(tenantId), isDeleted: { $ne: true } });
        if (!tenant || !tenant.botToken) {
            throw new common_1.BadRequestException('Do\'kon bot sozlamalari topilmadi');
        }
        const code = Math.floor(100000 + Math.random() * 900000).toString();
        const expires = new Date(Date.now() + 5 * 60 * 1000);
        client.resetPasswordOtp = code;
        client.resetPasswordOtpExpires = expires;
        await client.save();
        const message = `🔒 <b>Parolni tiklash</b>\n\nSizning tasdiqlash kodingiz: <code>${code}</code>\nUshbu kod 5 daqiqa davomida faol bo'ladi.`;
        const sent = await this.telegramService.sendOrderNotification(tenant.botToken, client.telegramId, message);
        if (!sent) {
            throw new common_1.BadRequestException('Kodni Telegram orqali yuborishda xatolik yuz berdi');
        }
    }
    async resetPassword(dto) {
        const { tenantId, phone, code, newPassword } = dto;
        const client = await this.clientModel.findOne({
            tenantId: new mongoose_2.Types.ObjectId(tenantId),
            phone,
            isActive: true,
        });
        if (!client) {
            throw new common_1.NotFoundException('Mijoz topilmadi');
        }
        if (!client.resetPasswordOtp || !client.resetPasswordOtpExpires) {
            throw new common_1.BadRequestException('Parolni tiklash so\'rovi yuborilmagan');
        }
        if (client.resetPasswordOtp !== code) {
            throw new common_1.BadRequestException('Tasdiqlash kodi noto\'g\'ri');
        }
        if (new Date() > client.resetPasswordOtpExpires) {
            throw new common_1.BadRequestException('Tasdiqlash kodining muddati tugagan');
        }
        const salt = await (0, bcryptjs_1.genSalt)(10);
        client.password = await (0, bcryptjs_1.hash)(newPassword, salt);
        client.resetPasswordOtp = undefined;
        client.resetPasswordOtpExpires = undefined;
        await client.save();
    }
    async createResetSession(telegramId, tenantId) {
        await this.botSessionModel.deleteMany({ telegramId });
        const session = new this.botSessionModel({
            telegramId,
            tenantId: new mongoose_2.Types.ObjectId(tenantId),
            status: 'WAITING_RESET_CONTACT',
            expiresAt: new Date(Date.now() + 5 * 60 * 1000),
        });
        await session.save();
    }
    async handleContactShareAndGenerateOtp(tenantId, telegramId, phoneNumber) {
        const session = await this.botSessionModel.findOne({
            telegramId,
            tenantId: new mongoose_2.Types.ObjectId(tenantId),
            status: 'WAITING_RESET_CONTACT',
            expiresAt: { $gt: new Date() },
        });
        if (!session) {
            return null;
        }
        let phone = phoneNumber.trim();
        if (!phone.startsWith('+')) {
            phone = '+' + phone;
        }
        const client = await this.clientModel.findOne({
            tenantId: new mongoose_2.Types.ObjectId(tenantId),
            phone,
            isActive: true,
        });
        if (!client) {
            throw new common_1.BadRequestException('Kechirasiz, yuborilgan telefon raqami tizimdagi profilingizga mos kelmadi.');
        }
        client.telegramId = telegramId;
        const code = Math.floor(100000 + Math.random() * 900000).toString();
        const expires = new Date(Date.now() + 5 * 60 * 1000);
        client.resetPasswordOtp = code;
        client.resetPasswordOtpExpires = expires;
        await client.save();
        await this.clientModel.deleteMany({
            tenantId: new mongoose_2.Types.ObjectId(tenantId),
            telegramId,
            isActive: false,
        });
        await this.botSessionModel.deleteOne({ _id: session._id });
        return code;
    }
};
exports.ClientService = ClientService;
exports.ClientService = ClientService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(client_schema_1.Client.name)),
    __param(1, (0, mongoose_1.InjectModel)(bot_session_schema_1.BotSession.name)),
    __param(2, (0, mongoose_1.InjectModel)('Product')),
    __param(3, (0, mongoose_1.InjectModel)(tenant_schema_1.Tenant.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        telegram_service_1.TelegramService,
        jwt_1.JwtService])
], ClientService);
//# sourceMappingURL=client.service.js.map