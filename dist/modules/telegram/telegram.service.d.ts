import { ConfigService } from '@nestjs/config';
export declare class TelegramService {
    private readonly configService;
    private readonly logger;
    constructor(configService: ConfigService);
    setBotMenuButton(tenantId: string, botToken: string): Promise<boolean>;
    setBotWebhook(tenantId: string, botToken: string): Promise<boolean>;
    validateInitData(initData: string, botToken: string): boolean;
    sendOrderNotification(botToken: string, chatId: number, text: string): Promise<boolean>;
    getMe(botToken: string): Promise<{
        ok: boolean;
        result?: any;
        description?: string;
    }>;
    getChat(botToken: string, chatId: number | string): Promise<{
        ok: boolean;
        result?: any;
        description?: string;
    }>;
    discoverGroupFromUpdates(tenantId: string, botToken: string): Promise<{
        id: number;
        title: string;
    } | null>;
}
