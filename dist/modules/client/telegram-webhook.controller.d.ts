import { ClientService } from './client.service';
import { TelegramService } from '../telegram/telegram.service';
import { Model } from 'mongoose';
import { TenantDocument } from '../tenant/schemas/tenant.schema';
export declare class ClientTelegramWebhookController {
    private readonly clientService;
    private readonly telegramService;
    private readonly tenantModel;
    private readonly logger;
    constructor(clientService: ClientService, telegramService: TelegramService, tenantModel: Model<TenantDocument>);
    handleWebhook(tenantId: string, update: any): Promise<{
        ok: boolean;
    }>;
}
