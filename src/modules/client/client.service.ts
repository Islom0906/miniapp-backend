import { Injectable, NotFoundException, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Client, ClientDocument } from './schemas/client.schema';
import { BotSession, BotSessionDocument } from './schemas/bot-session.schema';
import { RegisterClientDto } from './dto/register-client.dto';
import { LoginClientDto } from './dto/login-client.dto';
import { UpdateClientProfileDto } from './dto/update-client-profile.dto';
import { ChangeClientPasswordDto } from './dto/change-password.dto';
import { ForgotPasswordDto, ResetPasswordDto } from './dto/reset-password.dto';
import { TelegramService } from '../telegram/telegram.service';
import { Tenant, TenantDocument } from '../tenant/schemas/tenant.schema';
import { Product } from '../product/schemas/product.schema';
import { genSalt, hash, compare } from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class ClientService {
  constructor(
    @InjectModel(Client.name) private readonly clientModel: Model<ClientDocument>,
    @InjectModel(BotSession.name) private readonly botSessionModel: Model<BotSessionDocument>,
    @InjectModel('Product') private readonly productModel: Model<any>,
    @InjectModel(Tenant.name) private readonly tenantModel: Model<TenantDocument>,
    private readonly telegramService: TelegramService,
    private readonly jwtService: JwtService,
  ) {}

  // Parse and validate telegram initData
  private getTelegramIdFromInitData(initData: string, botToken: string): number | null {
    try {
      const isValid = this.telegramService.validateInitData(initData, botToken);
      if (!isValid) return null;

      const params = new URLSearchParams(initData);
      const userStr = params.get('user');
      if (!userStr) return null;

      const userObj = JSON.parse(userStr);
      return userObj.id ? Number(userObj.id) : null;
    } catch {
      return null;
    }
  }

  async register(dto: RegisterClientDto): Promise<{ token: string; client: ClientDocument }> {
    const { tenantId, phone, password, fullName, initData } = dto;

    let telegramId: number | null = null;
    if (initData) {
      const tenant = await this.tenantModel.findOne({ _id: new Types.ObjectId(tenantId), isDeleted: { $ne: true } });
      if (!tenant) {
        throw new BadRequestException('Do\'kon topilmadi');
      }
      if (!tenant.botToken) {
        throw new BadRequestException('Do\'kon bot tokeni topilmadi');
      }
      telegramId = this.getTelegramIdFromInitData(initData, tenant.botToken);
      if (!telegramId) {
        throw new BadRequestException('Telegram ma\'lumotlari haqiqiy emas yoki muddati o\'tgan');
      }
    }

    // Check if phone number is already registered under this tenant
    const existingByPhone = await this.clientModel.findOne({
      tenantId: new Types.ObjectId(tenantId),
      phone,
      isActive: true,
    });
    if (existingByPhone) {
      throw new BadRequestException('Bu telefon raqamli mijoz allaqachon ro\'yxatdan o\'tgan');
    }

    const salt = await genSalt(10);
    const passwordHash = await hash(password, salt);

    let client: ClientDocument;

    // If telegramId is present, check if we created an inactive client from Telegram /start command
    if (telegramId) {
      const inactiveClient = await this.clientModel.findOne({
        tenantId: new Types.ObjectId(tenantId),
        telegramId,
      });

      if (inactiveClient) {
        inactiveClient.phone = phone;
        inactiveClient.password = passwordHash;
        inactiveClient.fullName = fullName;
        inactiveClient.isActive = true;
        client = await inactiveClient.save();
      } else {
        client = new this.clientModel({
          tenantId: new Types.ObjectId(tenantId),
          telegramId,
          phone,
          password: passwordHash,
          fullName,
          isActive: true,
        });
        await client.save();
      }
    } else {
      client = new this.clientModel({
        tenantId: new Types.ObjectId(tenantId),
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

  async login(dto: LoginClientDto): Promise<{ token: string; client: ClientDocument }> {
    const { tenantId, phone, password } = dto;

    const client = await this.clientModel.findOne({
      tenantId: new Types.ObjectId(tenantId),
      phone,
      isActive: true,
    });

    if (!client) {
      throw new UnauthorizedException('Telefon raqam yoki parol noto\'g\'ri');
    }

    if (client.isBlocked) {
      throw new UnauthorizedException('Sizning profilingiz bloklangan');
    }

    const isMatch = await compare(password, client.password || '');
    if (!isMatch) {
      throw new UnauthorizedException('Telefon raqam yoki parol noto\'g\'ri');
    }

    const token = this.generateToken(client);
    return { token, client };
  }

  private generateToken(client: ClientDocument): string {
    return this.jwtService.sign(
      {
        clientId: client._id.toString(),
        tenantId: client.tenantId.toString(),
        phone: client.phone,
        role: 'CLIENT',
      },
    );
  }

  async getProfile(clientId: string): Promise<ClientDocument> {
    const client = await this.clientModel.findById(clientId);
    if (!client) {
      throw new NotFoundException('Mijoz topilmadi');
    }
    return client;
  }

  async updateProfile(clientId: string, dto: UpdateClientProfileDto): Promise<ClientDocument> {
    const client = await this.clientModel.findById(clientId);
    if (!client) {
      throw new NotFoundException('Mijoz topilmadi');
    }

    // If updating phone, check uniqueness
    if (dto.phone && dto.phone !== client.phone) {
      const existingPhone = await this.clientModel.findOne({
        tenantId: client.tenantId,
        phone: dto.phone,
        isActive: true,
      });
      if (existingPhone) {
        throw new BadRequestException('Bu telefon raqami allaqachon boshqa mijoz tomonidan ishlatilmoqda');
      }
    }

    // Assign only properties that are not undefined
    Object.keys(dto).forEach((key) => {
      if (dto[key] !== undefined) {
        client[key] = dto[key];
      }
    });
    return client.save();
  }

  async changePassword(clientId: string, dto: ChangeClientPasswordDto): Promise<void> {
    const client = await this.clientModel.findById(clientId);
    if (!client) {
      throw new NotFoundException('Mijoz topilmadi');
    }

    const isMatch = await compare(dto.oldPassword, client.password);
    if (!isMatch) {
      throw new BadRequestException('Eski parol noto\'g\'ri kiritildi');
    }

    const salt = await genSalt(10);
    client.password = await hash(dto.newPassword, salt);
    await client.save();
  }

  async toggleFavorite(clientId: string, productId: string): Promise<ClientDocument> {
    const client = await this.clientModel.findById(clientId);
    if (!client) {
      throw new NotFoundException('Mijoz topilmadi');
    }

    const productExists = await this.productModel.exists({ _id: productId });
    if (!productExists) {
      throw new NotFoundException('Mahsulot topilmadi');
    }

    const prodId = new Types.ObjectId(productId);
    const index = client.favorites.findIndex((id) => id.toString() === productId);

    if (index > -1) {
      client.favorites.splice(index, 1);
    } else {
      client.favorites.push(prodId);
    }

    return client.save();
  }

  async getFavorites(clientId: string): Promise<any[]> {
    const client = await this.clientModel.findById(clientId).populate({
      path: 'favorites',
      populate: { path: 'imageIds', model: 'File' }, // Populate product images
    });
    if (!client) {
      throw new NotFoundException('Mijoz topilmadi');
    }
    return client.favorites;
  }

  // Pre-create client from Telegram bot /start command
  async findOrCreateFromTelegramStart(tenantId: string, telegramId: number): Promise<ClientDocument> {
    const tId = new Types.ObjectId(tenantId);
    let client = await this.clientModel.findOne({ tenantId: tId, telegramId });

    if (!client) {
      client = new this.clientModel({
        tenantId: tId,
        telegramId,
        isActive: false, // not active until full registration in web app
        isBlocked: false,
      });
      await client.save();
    }

    return client;
  }

  // Admin panel actions
  async findAllByTenant(tenantId: string): Promise<any[]> {
    if (!Types.ObjectId.isValid(tenantId)) {
      throw new BadRequestException('Invalid tenant ID');
    }
    return this.clientModel
      .find({ tenantId: new Types.ObjectId(tenantId), isActive: true, isDeleted: { $ne: true } })
      .sort({ createdAt: -1 })
      .lean()
      .exec();
  }

  async findOneByTenant(tenantId: string, clientId: string): Promise<any> {
    if (!Types.ObjectId.isValid(tenantId) || !Types.ObjectId.isValid(clientId)) {
      throw new BadRequestException('Invalid ID format');
    }
    const client = await this.clientModel
      .findOne({
        _id: new Types.ObjectId(clientId),
        tenantId: new Types.ObjectId(tenantId),
        isDeleted: { $ne: true },
      })
      .populate('favorites')
      .lean()
      .exec();

    if (!client) {
      throw new NotFoundException('Mijoz topilmadi');
    }
    return client;
  }


  async toggleBlock(tenantId: string, clientId: string, isBlocked: boolean): Promise<ClientDocument> {
    const client = await this.clientModel.findOne({
      _id: new Types.ObjectId(clientId),
      tenantId: new Types.ObjectId(tenantId),
    });

    if (!client) {
      throw new NotFoundException('Mijoz topilmadi');
    }

    client.isBlocked = isBlocked;
    return client.save();
  }

  async forgotPassword(dto: ForgotPasswordDto): Promise<void> {
    const { tenantId, phone } = dto;

    const client = await this.clientModel.findOne({
      tenantId: new Types.ObjectId(tenantId),
      phone,
      isActive: true,
    });

    if (!client) {
      throw new NotFoundException('Bu telefon raqamli mijoz topilmadi');
    }

    if (!client.telegramId) {
      const tenant = await this.tenantModel.findOne({ _id: new Types.ObjectId(tenantId), isDeleted: { $ne: true } });
      if (!tenant || !tenant.botToken) {
        throw new BadRequestException('Do\'kon bot sozlamalari topilmadi');
      }

      let botUsername = tenant.botUsername || '';
      if (!botUsername) {
        try {
          const response = await fetch(`https://api.telegram.org/bot${tenant.botToken}/getMe`);
          const data = await response.json() as any;
          if (data.ok && data.result?.username) {
            botUsername = data.result.username;
            tenant.botUsername = botUsername;
            await tenant.save();
          }
        } catch (error) {
          // Fail silently
        }
      }

      botUsername = botUsername.replace('@', '');
      const link = `https://t.me/${botUsername}?start=reset`;

      throw new BadRequestException({
        code: 'TELEGRAM_NOT_LINKED',
        message: 'Profilingiz Telegram bot bilan bog\'lanmagan. Parolni tiklash uchun botimizga kirib, start tugmasini bosing.',
        link,
      });
    }

    const tenant = await this.tenantModel.findOne({ _id: new Types.ObjectId(tenantId), isDeleted: { $ne: true } });
    if (!tenant || !tenant.botToken) {
      throw new BadRequestException('Do\'kon bot sozlamalari topilmadi');
    }

    // Generate 6 digit numeric code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expires = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes expiration

    client.resetPasswordOtp = code;
    client.resetPasswordOtpExpires = expires;
    await client.save();

    // Send the code to Telegram
    const message = `🔒 <b>Parolni tiklash</b>\n\nSizning tasdiqlash kodingiz: <code>${code}</code>\nUshbu kod 5 daqiqa davomida faol bo'ladi.`;
    const sent = await this.telegramService.sendOrderNotification(tenant.botToken, client.telegramId, message);
    if (!sent) {
      throw new BadRequestException('Kodni Telegram orqali yuborishda xatolik yuz berdi');
    }
  }

  async resetPassword(dto: ResetPasswordDto): Promise<void> {
    const { tenantId, phone, code, newPassword } = dto;

    const client = await this.clientModel.findOne({
      tenantId: new Types.ObjectId(tenantId),
      phone,
      isActive: true,
    });

    if (!client) {
      throw new NotFoundException('Mijoz topilmadi');
    }

    if (!client.resetPasswordOtp || !client.resetPasswordOtpExpires) {
      throw new BadRequestException('Parolni tiklash so\'rovi yuborilmagan');
    }

    if (client.resetPasswordOtp !== code) {
      throw new BadRequestException('Tasdiqlash kodi noto\'g\'ri');
    }

    if (new Date() > client.resetPasswordOtpExpires) {
      throw new BadRequestException('Tasdiqlash kodining muddati tugagan');
    }

    const salt = await genSalt(10);
    client.password = await hash(newPassword, salt);
    
    // Clear OTP fields
    client.resetPasswordOtp = undefined;
    client.resetPasswordOtpExpires = undefined;
    
    await client.save();
  }

  async createResetSession(telegramId: number, tenantId: string): Promise<void> {
    // Delete any existing session for this telegramId
    await this.botSessionModel.deleteMany({ telegramId });

    // Create a new session
    const session = new this.botSessionModel({
      telegramId,
      tenantId: new Types.ObjectId(tenantId),
      status: 'WAITING_RESET_CONTACT',
      expiresAt: new Date(Date.now() + 5 * 60 * 1000), // 5 minutes TTL
    });
    await session.save();
  }

  async handleContactShareAndGenerateOtp(tenantId: string, telegramId: number, phoneNumber: string): Promise<string | null> {
    // Find active session
    const session = await this.botSessionModel.findOne({
      telegramId,
      tenantId: new Types.ObjectId(tenantId),
      status: 'WAITING_RESET_CONTACT',
      expiresAt: { $gt: new Date() },
    });

    if (!session) {
      return null;
    }

    // Normalize phone number (must start with +)
    let phone = phoneNumber.trim();
    if (!phone.startsWith('+')) {
      phone = '+' + phone;
    }

    // Find active client profile
    const client = await this.clientModel.findOne({
      tenantId: new Types.ObjectId(tenantId),
      phone,
      isActive: true,
    });

    if (!client) {
      throw new BadRequestException('Kechirasiz, yuborilgan telefon raqami tizimdagi profilingizga mos kelmadi.');
    }

    // Link telegramId to this client
    client.telegramId = telegramId;

    // Generate 6 digit numeric code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expires = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes expiration

    client.resetPasswordOtp = code;
    client.resetPasswordOtpExpires = expires;
    await client.save();

    // Delete any inactive duplicate clients with the same telegramId to prevent index conflicts
    await this.clientModel.deleteMany({
      tenantId: new Types.ObjectId(tenantId),
      telegramId,
      isActive: false,
    });

    // Delete the session
    await this.botSessionModel.deleteOne({ _id: session._id });

    return code;
  }
}
