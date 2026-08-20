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
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("mongoose");
const user_model_1 = require("../user/user.model");
const tenant_schema_1 = require("../modules/tenant/schemas/tenant.schema");
const mongoose_2 = require("@nestjs/mongoose");
const bcryptjs_1 = require("bcryptjs");
const jwt_1 = require("@nestjs/jwt");
let AuthService = class AuthService {
    constructor(userModel, tenantModel, jwtService) {
        this.userModel = userModel;
        this.tenantModel = tenantModel;
        this.jwtService = jwtService;
    }
    async register(dto) {
        const existUser = await this.isExistUser(dto.email);
        if (existUser) {
            throw new common_1.BadRequestException("Bu email bilan foydalanuvchi allaqachon ro'yxatdan o'tgan");
        }
        if (dto.username) {
            const existUsername = await this.userModel.findOne({ username: dto.username.toLowerCase().trim(), isDeleted: { $ne: true } });
            if (existUsername) {
                throw new common_1.BadRequestException("Bu username bilan foydalanuvchi allaqachon ro'yxatdan o'tgan");
            }
        }
        const salt = await (0, bcryptjs_1.genSalt)(10);
        const passwordHash = await (0, bcryptjs_1.hash)(dto.password, salt);
        const newUser = await this.userModel.create({
            ...dto,
            password: passwordHash,
            role: dto.role || 'TENANT_ADMIN',
        });
        const token = await this.issueTokenPair(String(newUser._id), newUser.role, newUser.tenantId ? String(newUser.tenantId) : null);
        return { user: this.getUserField(newUser), ...token };
    }
    async login(dto) {
        const identifier = dto.email || dto.username;
        if (!identifier) {
            throw new common_1.BadRequestException('Email yoki Username kiritilishi shart');
        }
        const existUser = await this.findUserByEmailOrUsername(identifier);
        if (!existUser) {
            throw new common_1.BadRequestException('Foydalanuvchi topilmadi');
        }
        if (!existUser.isActive) {
            throw new common_1.BadRequestException('Foydalanuvchi hisobi faol emas');
        }
        const currentPassword = await (0, bcryptjs_1.compare)(dto.password, existUser.password);
        if (!currentPassword) {
            throw new common_1.BadRequestException("Parol noto'g'ri");
        }
        if (existUser.role === 'TENANT_ADMIN' && existUser.tenantId) {
            const tenant = await this.tenantModel.findById(existUser.tenantId);
            if (!tenant || tenant.subscriptionStatus !== 'ACTIVE') {
                throw new common_1.BadRequestException('Do\'kon faol emas yoki obuna muddati tugagan');
            }
        }
        const token = await this.issueTokenPair(String(existUser._id), existUser.role, existUser.tenantId ? String(existUser.tenantId) : null);
        return { user: this.getUserField(existUser), ...token };
    }
    async getNewToken({ refresh }) {
        if (!refresh) {
            throw new common_1.UnauthorizedException("Iltimos ro'yxatdan o'ting!");
        }
        try {
            const result = await this.jwtService.verifyAsync(refresh);
            if (!result) {
                throw new common_1.UnauthorizedException('Token muddati tugagan yoki yaroqli emas!');
            }
            const user = await this.userModel.findById(result._id);
            if (!user) {
                throw new common_1.UnauthorizedException('Foydalanuvchi topilmadi');
            }
            if (!user.isActive) {
                throw new common_1.UnauthorizedException('Foydalanuvchi hisobi faol emas');
            }
            if (user.role === 'TENANT_ADMIN' && user.tenantId) {
                const tenant = await this.tenantModel.findById(user.tenantId);
                if (!tenant || tenant.subscriptionStatus !== 'ACTIVE') {
                    throw new common_1.UnauthorizedException('Do\'kon faol emas yoki obuna muddati tugagan');
                }
            }
            const token = await this.issueTokenPair(String(user._id), user.role, user.tenantId ? String(user.tenantId) : null);
            return { user: this.getUserField(user), ...token };
        }
        catch (error) {
            throw new common_1.UnauthorizedException('Token muddati tugagan yoki yaroqli emas!');
        }
    }
    async isExistUser(email) {
        return this.userModel.findOne({ email: email.toLowerCase().trim(), isDeleted: { $ne: true } });
    }
    async findUserByEmailOrUsername(emailOrUsername) {
        const queryVal = emailOrUsername.toLowerCase().trim();
        return this.userModel.findOne({
            $or: [
                { email: queryVal },
                { username: queryVal }
            ],
            isDeleted: { $ne: true }
        });
    }
    async issueTokenPair(userId, role, tenantId) {
        const data = { _id: userId, role, tenantId };
        const refresh = await this.jwtService.signAsync(data, {
            expiresIn: '1d',
        });
        const access = await this.jwtService.signAsync(data, {
            expiresIn: '2h',
        });
        return { refresh, access };
    }
    getUserField(user) {
        return {
            _id: user._id,
            email: user.email,
            username: user.username,
            fullName: user.fullName,
            role: user.role,
            tenantId: user.tenantId,
            phone: user.phone,
            address: user.address,
        };
    }
    async getAllUsers(query) {
        const page = parseInt(query.page) || 1;
        const limit = parseInt(query.limit) || 10;
        const skip = (page - 1) * limit;
        const filter = { role: { $ne: 'SUPER_ADMIN' } };
        if (query.search) {
            const searchRegex = new RegExp(query.search, 'i');
            filter.fullName = searchRegex;
        }
        const [users, total] = await Promise.all([
            this.userModel
                .find(filter)
                .select('fullName email username role tenantId phone address isActive')
                .skip(skip)
                .limit(limit),
            this.userModel.countDocuments(filter),
        ]);
        return {
            data: users,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    async getUserById(id) {
        const user = await this.userModel.findById(id).select('-password -__v');
        if (!user) {
            throw new common_1.NotFoundException('Foydalanuvchi topilmadi');
        }
        return user;
    }
    async updateUser(userId, dto) {
        const user = await this.userModel.findById(userId);
        if (!user) {
            throw new common_1.NotFoundException('Foydalanuvchi topilmadi');
        }
        if (dto.username && dto.username.toLowerCase().trim() !== user.username) {
            const existUsername = await this.userModel.findOne({
                username: dto.username.toLowerCase().trim(),
                _id: { $ne: userId },
                isDeleted: { $ne: true }
            });
            if (existUsername) {
                throw new common_1.BadRequestException("Bu username bilan foydalanuvchi allaqachon ro'yxatdan o'tgan");
            }
        }
        const updatedUser = await this.userModel
            .findByIdAndUpdate(userId, { $set: dto }, { new: true })
            .select('-password -__v');
        return updatedUser;
    }
    async changePassword(userId, dto) {
        const user = await this.userModel.findById(userId);
        if (!user) {
            throw new common_1.NotFoundException('Foydalanuvchi topilmadi');
        }
        const isOldPasswordCorrect = await (0, bcryptjs_1.compare)(dto.oldPassword, user.password);
        if (!isOldPasswordCorrect) {
            throw new common_1.BadRequestException("Eski parol noto'g'ri");
        }
        const salt = await (0, bcryptjs_1.genSalt)(10);
        const newPasswordHash = await (0, bcryptjs_1.hash)(dto.newPassword, salt);
        await this.userModel.findByIdAndUpdate(userId, { password: newPasswordHash });
        return { message: "Parol muvaffaqiyatli o'zgartirildi" };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_2.InjectModel)(user_model_1.User.name)),
    __param(1, (0, mongoose_2.InjectModel)(tenant_schema_1.Tenant.name)),
    __metadata("design:paramtypes", [mongoose_1.Model,
        mongoose_1.Model,
        jwt_1.JwtService])
], AuthService);
//# sourceMappingURL=auth.service.js.map