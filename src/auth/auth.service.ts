import { BadRequestException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { Model } from 'mongoose';
import { User, UserDocument } from '../user/user.model';
import { Tenant, TenantDocument } from '../modules/tenant/schemas/tenant.schema';
import { InjectModel } from '@nestjs/mongoose';
import { RegisterDto } from './dto/registerDto';
import { compare, genSalt, hash } from 'bcryptjs';
import { LoginDto } from './dto/login.dto';
import { JwtService } from '@nestjs/jwt';
import { TokenDto } from './dto/token.dto';
import { UpdateUserDto } from './dto/updateUser.dto';
import { ChangePasswordDto } from './dto/changePassword.dto';
import { GetUsersQueryDto } from './dto/getUsersQuery.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Tenant.name) private tenantModel: Model<TenantDocument>,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const existUser = await this.isExistUser(dto.email);
    if (existUser) {
      throw new BadRequestException("Bu email bilan foydalanuvchi allaqachon ro'yxatdan o'tgan");
    }

    if (dto.username) {
      const existUsername = await this.userModel.findOne({ username: dto.username.toLowerCase().trim(), isDeleted: { $ne: true } });
      if (existUsername) {
        throw new BadRequestException("Bu username bilan foydalanuvchi allaqachon ro'yxatdan o'tgan");
      }
    }

    const salt = await genSalt(10);
    const passwordHash = await hash(dto.password, salt);

    const newUser = await this.userModel.create({
      ...dto,
      password: passwordHash,
      role: dto.role || 'TENANT_ADMIN',
    });

    const token = await this.issueTokenPair(
      String(newUser._id),
      newUser.role,
      newUser.tenantId ? String(newUser.tenantId) : null,
    );

    return { user: this.getUserField(newUser), ...token };
  }

  async login(dto: LoginDto) {
    const identifier = dto.email || dto.username;
    if (!identifier) {
      throw new BadRequestException('Email yoki Username kiritilishi shart');
    }

    const existUser = await this.findUserByEmailOrUsername(identifier);
    if (!existUser) {
      throw new BadRequestException('Foydalanuvchi topilmadi');
    }

    if (!existUser.isActive) {
      throw new BadRequestException('Foydalanuvchi hisobi faol emas');
    }

    const currentPassword = await compare(dto.password, existUser.password);
    if (!currentPassword) {
      throw new BadRequestException("Parol noto'g'ri");
    }

    // Check tenant subscription if user is a TENANT_ADMIN
    if (existUser.role === 'TENANT_ADMIN' && existUser.tenantId) {
      const tenant = await this.tenantModel.findById(existUser.tenantId);
      if (!tenant || tenant.subscriptionStatus !== 'ACTIVE') {
        throw new BadRequestException('Do\'kon faol emas yoki obuna muddati tugagan');
      }
    }

    const token = await this.issueTokenPair(
      String(existUser._id),
      existUser.role,
      existUser.tenantId ? String(existUser.tenantId) : null,
    );

    return { user: this.getUserField(existUser), ...token };
  }

  async getNewToken({ refresh }: TokenDto) {
    if (!refresh) {
      throw new UnauthorizedException("Iltimos ro'yxatdan o'ting!");
    }

    try {
      const result = await this.jwtService.verifyAsync(refresh);
      if (!result) {
        throw new UnauthorizedException('Token muddati tugagan yoki yaroqli emas!');
      }

      const user = await this.userModel.findById(result._id);
      if (!user) {
        throw new UnauthorizedException('Foydalanuvchi topilmadi');
      }

      if (!user.isActive) {
        throw new UnauthorizedException('Foydalanuvchi hisobi faol emas');
      }

      if (user.role === 'TENANT_ADMIN' && user.tenantId) {
        const tenant = await this.tenantModel.findById(user.tenantId);
        if (!tenant || tenant.subscriptionStatus !== 'ACTIVE') {
          throw new UnauthorizedException('Do\'kon faol emas yoki obuna muddati tugagan');
        }
      }

      const token = await this.issueTokenPair(
        String(user._id),
        user.role,
        user.tenantId ? String(user.tenantId) : null,
      );
      return { user: this.getUserField(user), ...token };
    } catch (error) {
      throw new UnauthorizedException('Token muddati tugagan yoki yaroqli emas!');
    }
  }

  async isExistUser(email: string): Promise<UserDocument> {
    return this.userModel.findOne({ email: email.toLowerCase().trim(), isDeleted: { $ne: true } });
  }

  async findUserByEmailOrUsername(emailOrUsername: string): Promise<UserDocument> {
    const queryVal = emailOrUsername.toLowerCase().trim();
    return this.userModel.findOne({
      $or: [
        { email: queryVal },
        { username: queryVal }
      ],
      isDeleted: { $ne: true }
    });
  }

  async issueTokenPair(userId: string, role: string, tenantId: string | null) {
    const data = { _id: userId, role, tenantId };

    const refresh = await this.jwtService.signAsync(data, {
      expiresIn: '1d',
    });

    const access = await this.jwtService.signAsync(data, {
      expiresIn: '2h',
    });

    return { refresh, access };
  }

  getUserField(user: UserDocument) {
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

  async getAllUsers(query: GetUsersQueryDto) {
    const page = parseInt(query.page) || 1;
    const limit = parseInt(query.limit) || 10;
    const skip = (page - 1) * limit;

    const filter: any = { role: { $ne: 'SUPER_ADMIN' } };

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

  async getUserById(id: string) {
    const user = await this.userModel.findById(id).select('-password -__v');

    if (!user) {
      throw new NotFoundException('Foydalanuvchi topilmadi');
    }

    return user;
  }

  async updateUser(userId: string, dto: UpdateUserDto) {
    const user = await this.userModel.findById(userId);

    if (!user) {
      throw new NotFoundException('Foydalanuvchi topilmadi');
    }

    if (dto.username && dto.username.toLowerCase().trim() !== user.username) {
      const existUsername = await this.userModel.findOne({
        username: dto.username.toLowerCase().trim(),
        _id: { $ne: userId },
        isDeleted: { $ne: true }
      });
      if (existUsername) {
        throw new BadRequestException("Bu username bilan foydalanuvchi allaqachon ro'yxatdan o'tgan");
      }
    }

    const updatedUser = await this.userModel
      .findByIdAndUpdate(userId, { $set: dto }, { new: true })
      .select('-password -__v');

    return updatedUser;
  }

  async changePassword(userId: string, dto: ChangePasswordDto) {
    const user = await this.userModel.findById(userId);

    if (!user) {
      throw new NotFoundException('Foydalanuvchi topilmadi');
    }

    const isOldPasswordCorrect = await compare(dto.oldPassword, user.password);

    if (!isOldPasswordCorrect) {
      throw new BadRequestException("Eski parol noto'g'ri");
    }

    const salt = await genSalt(10);
    const newPasswordHash = await hash(dto.newPassword, salt);

    await this.userModel.findByIdAndUpdate(userId, { password: newPasswordHash });

    return { message: "Parol muvaffaqiyatli o'zgartirildi" };
  }
}