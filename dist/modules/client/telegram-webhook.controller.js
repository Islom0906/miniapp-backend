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
var ClientTelegramWebhookController_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClientTelegramWebhookController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const client_service_1 = require("./client.service");
const telegram_service_1 = require("../telegram/telegram.service");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const tenant_schema_1 = require("../tenant/schemas/tenant.schema");
let ClientTelegramWebhookController = ClientTelegramWebhookController_1 = class ClientTelegramWebhookController {
    constructor(clientService, telegramService, tenantModel) {
        this.clientService = clientService;
        this.telegramService = telegramService;
        this.tenantModel = tenantModel;
        this.logger = new common_1.Logger(ClientTelegramWebhookController_1.name);
    }
    async handleWebhook(tenantId, update) {
        this.logger.log(`Received telegram update for tenant ${tenantId}`);
        if (!update || !update.message) {
            return { ok: true };
        }
        const { message } = update;
        const telegramId = message.from?.id;
        const chatId = message.chat?.id;
        const text = message.text;
        if (!telegramId || !chatId) {
            return { ok: true };
        }
        if (text && text.startsWith('/start')) {
            try {
                const tenant = await this.tenantModel.findOne({ _id: new mongoose_2.Types.ObjectId(tenantId), isDeleted: { $ne: true } });
                if (!tenant) {
                    this.logger.warn(`Tenant not found for ID: ${tenantId}`);
                    return { ok: true };
                }
                await this.clientService.findOrCreateFromTelegramStart(tenantId, telegramId);
                const welcomeMessage = `👋 <b>Assalomu alaykum, ${message.from.first_name || 'Mijoz'}!</b>\n\nDo'konimiz botiga xush kelibsiz. Do'konimizdan xarid qilish uchun pastdagi "Open Store" tugmasini bosing yoki quyidagi havola orqali kiring.`;
                if (tenant.botToken) {
                    await this.telegramService.sendOrderNotification(tenant.botToken, chatId, welcomeMessage);
                }
            }
            catch (error) {
                this.logger.error(`Error handling /start command for tenant ${tenantId}:`, error);
            }
        }
        return { ok: true };
    }
};
exports.ClientTelegramWebhookController = ClientTelegramWebhookController;
__decorate([
    (0, common_1.Post)('webhook/:tenantId'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Telegram Webhook handler for bot updates' }),
    __param(0, (0, common_1.Param)('tenantId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ClientTelegramWebhookController.prototype, "handleWebhook", null);
exports.ClientTelegramWebhookController = ClientTelegramWebhookController = ClientTelegramWebhookController_1 = __decorate([
    (0, swagger_1.ApiTags)('Storefront - Telegram Webhook'),
    (0, common_1.Controller)('v1/store/telegram'),
    __param(2, (0, mongoose_1.InjectModel)(tenant_schema_1.Tenant.name)),
    __metadata("design:paramtypes", [client_service_1.ClientService,
        telegram_service_1.TelegramService,
        mongoose_2.Model])
], ClientTelegramWebhookController);
//# sourceMappingURL=telegram-webhook.controller.js.map