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
const telegram_service_1 = require("../telegram/telegram.service");
const tenant_schema_1 = require("../tenant/schemas/tenant.schema");
const bcryptjs_1 = require("bcryptjs");
const jwt_1 = require("@nestjs/jwt");
let ClientService = class ClientService {
    constructor(clientModel, productModel, tenantModel, telegramService, jwtService) {
        this.clientModel = clientModel;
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
        }, { expiresIn: '2d' });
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
        return this.clientModel.find({ tenantId: new mongoose_2.Types.ObjectId(tenantId), isActive: true }).exec();
    }
    async findOneByTenant(tenantId, clientId) {
        const client = await this.clientModel.findOne({
            _id: new mongoose_2.Types.ObjectId(clientId),
            tenantId: new mongoose_2.Types.ObjectId(tenantId),
        }).populate('favorites');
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
};
exports.ClientService = ClientService;
exports.ClientService = ClientService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(client_schema_1.Client.name)),
    __param(1, (0, mongoose_1.InjectModel)('Product')),
    __param(2, (0, mongoose_1.InjectModel)(tenant_schema_1.Tenant.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        telegram_service_1.TelegramService,
        jwt_1.JwtService])
], ClientService);
//# sourceMappingURL=client.service.js.map