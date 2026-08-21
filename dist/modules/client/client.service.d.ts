import { Model } from 'mongoose';
import { ClientDocument } from './schemas/client.schema';
import { BotSessionDocument } from './schemas/bot-session.schema';
import { RegisterClientDto } from './dto/register-client.dto';
import { LoginClientDto } from './dto/login-client.dto';
import { UpdateClientProfileDto } from './dto/update-client-profile.dto';
import { ChangeClientPasswordDto } from './dto/change-password.dto';
import { ForgotPasswordDto, ResetPasswordDto } from './dto/reset-password.dto';
import { TelegramService } from '../telegram/telegram.service';
import { TenantDocument } from '../tenant/schemas/tenant.schema';
import { JwtService } from '@nestjs/jwt';
export declare class ClientService {
    private readonly clientModel;
    private readonly botSessionModel;
    private readonly productModel;
    private readonly tenantModel;
    private readonly telegramService;
    private readonly jwtService;
    constructor(clientModel: Model<ClientDocument>, botSessionModel: Model<BotSessionDocument>, productModel: Model<any>, tenantModel: Model<TenantDocument>, telegramService: TelegramService, jwtService: JwtService);
    private getTelegramIdFromInitData;
    register(dto: RegisterClientDto): Promise<{
        token: string;
        client: ClientDocument;
    }>;
    login(dto: LoginClientDto): Promise<{
        token: string;
        client: ClientDocument;
    }>;
    private generateToken;
    getProfile(clientId: string): Promise<ClientDocument>;
    updateProfile(clientId: string, dto: UpdateClientProfileDto): Promise<ClientDocument>;
    changePassword(clientId: string, dto: ChangeClientPasswordDto): Promise<void>;
    toggleFavorite(clientId: string, productId: string): Promise<ClientDocument>;
    getFavorites(clientId: string): Promise<any[]>;
    findOrCreateFromTelegramStart(tenantId: string, telegramId: number): Promise<ClientDocument>;
    findAllByTenant(tenantId: string): Promise<ClientDocument[]>;
    findOneByTenant(tenantId: string, clientId: string): Promise<ClientDocument>;
    toggleBlock(tenantId: string, clientId: string, isBlocked: boolean): Promise<ClientDocument>;
    forgotPassword(dto: ForgotPasswordDto): Promise<void>;
    resetPassword(dto: ResetPasswordDto): Promise<void>;
    createResetSession(telegramId: number, tenantId: string): Promise<void>;
    handleContactShareAndGenerateOtp(tenantId: string, telegramId: number, phoneNumber: string): Promise<string | null>;
}
