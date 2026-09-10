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
        if (!update) {
            return { ok: true };
        }
        const chatMemberUpdate = update.my_chat_member || update.chat_member;
        if (chatMemberUpdate) {
            const chat = chatMemberUpdate.chat;
            const chatType = chat?.type;
            const newStatus = chatMemberUpdate.new_chat_member?.status;
            const chatId = chat?.id;
            const chatTitle = chat?.title || 'Telegram Guruhi';
            const isBot = chatMemberUpdate.new_chat_member?.user?.is_bot;
            if (chatId && chatId < 0 && (chatType === 'group' || chatType === 'supergroup') && (update.my_chat_member || isBot)) {
                try {
                    const tenant = await this.tenantModel.findOne({
                        _id: new mongoose_2.Types.ObjectId(tenantId),
                        isDeleted: { $ne: true },
                    });
                    if (tenant) {
                        if (newStatus === 'administrator') {
                            tenant.telegramGroupId = chatId;
                            tenant.telegramGroupTitle = chatTitle;
                            await tenant.save();
                            this.logger.log(`Linked Telegram Group ${chatId} (${chatTitle}) to tenant ${tenantId}`);
                            if (tenant.botToken) {
                                const welcomeGroupMsg = `✅ <b>Guruh muvaffaqiyatli bog'landi!</b>\n\nUshbu guruh <b>${tenant.name}</b> do'koniga biriktirildi. Yangi buyurtmalar va status o'zgarishlari to'g'ridan-to'g'ri shu yerga yuboriladi.`;
                                await this.telegramService.sendOrderNotification(tenant.botToken, chatId, welcomeGroupMsg);
                            }
                        }
                        else if (newStatus === 'left' || newStatus === 'kicked' || newStatus === 'restricted') {
                            if (tenant.telegramGroupId === chatId) {
                                tenant.telegramGroupId = null;
                                tenant.telegramGroupTitle = null;
                                await tenant.save();
                                this.logger.log(`Unlinked Telegram Group ${chatId} from tenant ${tenantId}`);
                            }
                        }
                    }
                }
                catch (error) {
                    this.logger.error(`Error handling chat member update for tenant ${tenantId}:`, error);
                }
            }
            return { ok: true };
        }
        if (update.message?.migrate_to_chat_id) {
            const newChatId = update.message.migrate_to_chat_id;
            try {
                const tenant = await this.tenantModel.findOne({
                    _id: new mongoose_2.Types.ObjectId(tenantId),
                    isDeleted: { $ne: true },
                });
                if (tenant) {
                    tenant.telegramGroupId = newChatId;
                    await tenant.save();
                    this.logger.log(`Updated group migration to ${newChatId} for tenant ${tenantId}`);
                }
            }
            catch (error) {
                this.logger.error(`Error handling migrate_to_chat_id for tenant ${tenantId}:`, error);
            }
            return { ok: true };
        }
        if (!update.message) {
            return { ok: true };
        }
        const { message } = update;
        const telegramId = message.from?.id;
        const chatId = message.chat?.id;
        const chatType = message.chat?.type;
        const text = message.text;
        const contact = message.contact;
        if (message.new_chat_members && Array.isArray(message.new_chat_members)) {
            const hasBot = message.new_chat_members.some((m) => m.is_bot);
            if (hasBot && chatId) {
                try {
                    const tenant = await this.tenantModel.findOne({
                        _id: new mongoose_2.Types.ObjectId(tenantId),
                        isDeleted: { $ne: true },
                    });
                    if (tenant && tenant.botToken && !tenant.telegramGroupId) {
                        const promptAdminMsg = `👋 <b>Assalomu alaykum!</b>\n\nBuyurtmalar haqidagi bildirishnomalarni ushbu guruhga qabul qilish uchun, iltimos, botga <b>Administrator</b> huquqini bering.`;
                        await this.telegramService.sendOrderNotification(tenant.botToken, chatId, promptAdminMsg);
                    }
                }
                catch (error) {
                    this.logger.error(`Error handling new_chat_members for tenant ${tenantId}:`, error);
                }
            }
        }
        if (!telegramId || !chatId) {
            return { ok: true };
        }
        if (chatType === 'group' || chatType === 'supergroup') {
            const chatTitle = message.chat?.title || 'Telegram Guruhi';
            if (text && (text.startsWith('/connect') || text.startsWith('/start') || text.startsWith('/bind') || text.startsWith('/link') || text.startsWith('/status'))) {
                try {
                    const tenant = await this.tenantModel.findOne({
                        _id: new mongoose_2.Types.ObjectId(tenantId),
                        isDeleted: { $ne: true },
                    });
                    if (tenant) {
                        tenant.telegramGroupId = chatId;
                        tenant.telegramGroupTitle = chatTitle;
                        await tenant.save();
                        this.logger.log(`Explicitly linked Telegram Group ${chatId} (${chatTitle}) to tenant ${tenantId}`);
                        if (tenant.botToken) {
                            const welcomeGroupMsg = `✅ <b>Guruh muvaffaqiyatli bog'landi!</b>\n\nUshbu guruh <b>${tenant.name}</b> do'koniga biriktirildi. Yangi buyurtmalar va status o'zgarishlari to'g'ridan-to'g'ri shu yerga yuboriladi.`;
                            await this.telegramService.sendOrderNotification(tenant.botToken, chatId, welcomeGroupMsg);
                        }
                    }
                }
                catch (error) {
                    this.logger.error(`Error connecting group ${chatId} for tenant ${tenantId}:`, error);
                }
            }
            return { ok: true };
        }
        if (contact) {
            if (contact.user_id && contact.user_id !== telegramId) {
                try {
                    const tenant = await this.tenantModel.findOne({ _id: new mongoose_2.Types.ObjectId(tenantId), isDeleted: { $ne: true } });
                    if (tenant && tenant.botToken) {
                        await this.telegramService.sendOrderNotification(tenant.botToken, chatId, `⚠️ Iltimos, faqat o'zingizning telefon raqamingizni yuborish uchun tugmani bosing.`);
                    }
                }
                catch { }
                return { ok: true };
            }
            try {
                const code = await this.clientService.handleContactShareAndGenerateOtp(tenantId, telegramId, contact.phone_number);
                if (code) {
                    const tenant = await this.tenantModel.findOne({ _id: new mongoose_2.Types.ObjectId(tenantId), isDeleted: { $ne: true } });
                    if (tenant && tenant.botToken) {
                        const successMsg = `🔒 <b>Parolni tiklash</b>\n\nProfilingiz botga muvaffaqiyatli bog'landi.\n\nSizning tasdiqlash kodingiz: <code>${code}</code>\nUshbu kod 5 daqiqa davomida faol bo'ladi.`;
                        await this.telegramService.sendOrderNotification(tenant.botToken, chatId, successMsg);
                    }
                }
            }
            catch (error) {
                try {
                    const tenant = await this.tenantModel.findOne({ _id: new mongoose_2.Types.ObjectId(tenantId), isDeleted: { $ne: true } });
                    if (tenant && tenant.botToken) {
                        await this.telegramService.sendOrderNotification(tenant.botToken, chatId, `❌ Xatolik: ${error.message}`);
                    }
                }
                catch { }
            }
            return { ok: true };
        }
        if (text && text.startsWith('/start')) {
            try {
                const tenant = await this.tenantModel.findOne({ _id: new mongoose_2.Types.ObjectId(tenantId), isDeleted: { $ne: true } });
                if (!tenant) {
                    this.logger.warn(`Tenant not found for ID: ${tenantId}`);
                    return { ok: true };
                }
                const parts = text.split(' ');
                const startParam = parts[1];
                if (startParam === 'reset') {
                    await this.clientService.createResetSession(telegramId, tenantId);
                    if (tenant.botToken) {
                        const requestContactMsg = `🔒 <b>Parolni tiklash</b>\n\nProfilingizni tasdiqlash uchun quyidagi <b>"Telefon raqamni yuborish"</b> tugmasini bosing.`;
                        const keyboard = {
                            keyboard: [
                                [
                                    {
                                        text: '📱 Telefon raqamni yuborish',
                                        request_contact: true,
                                    },
                                ],
                            ],
                            resize_keyboard: true,
                            one_time_keyboard: true,
                        };
                        await fetch(`https://api.telegram.org/bot${tenant.botToken}/sendMessage`, {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json',
                            },
                            body: JSON.stringify({
                                chat_id: chatId,
                                text: requestContactMsg,
                                parse_mode: 'HTML',
                                reply_markup: keyboard,
                            }),
                        });
                    }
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
    (0, swagger_1.ApiExcludeController)(),
    (0, common_1.Controller)('v1/store/telegram'),
    __param(2, (0, mongoose_1.InjectModel)(tenant_schema_1.Tenant.name)),
    __metadata("design:paramtypes", [client_service_1.ClientService,
        telegram_service_1.TelegramService,
        mongoose_2.Model])
], ClientTelegramWebhookController);
//# sourceMappingURL=telegram-webhook.controller.js.map