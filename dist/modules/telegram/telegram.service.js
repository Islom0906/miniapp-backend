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
var TelegramService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TelegramService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const crypto = require("crypto");
let TelegramService = TelegramService_1 = class TelegramService {
    constructor(configService) {
        this.configService = configService;
        this.logger = new common_1.Logger(TelegramService_1.name);
    }
    async setBotMenuButton(tenantId, botToken) {
        const url = `https://api.telegram.org/bot${botToken}/setChatMenuButton`;
        const baseUrl = this.configService.get('WEBAPP_URL') || 'http://localhost:4100';
        const webAppUrl = `${baseUrl}?tenantId=${tenantId}`;
        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    menu_button: {
                        type: 'web_app',
                        text: '🛍 Do\'konni ochish',
                        web_app: {
                            url: webAppUrl,
                        },
                    },
                }),
                signal: AbortSignal.timeout(10000),
            });
            const data = (await response.json());
            if (!data.ok) {
                this.logger.error(`Failed to set Telegram menu button for tenant ${tenantId}: ${data.description}`);
                return false;
            }
            this.logger.log(`Successfully set Telegram menu button for tenant ${tenantId} to ${webAppUrl}`);
            return true;
        }
        catch (error) {
            const errMsg = error.cause?.message || error.message || error;
            this.logger.warn(`Could not configure Telegram menu button for tenant ${tenantId}: ${errMsg}`);
            return false;
        }
    }
    async setBotWebhook(tenantId, botToken) {
        const backendUrl = this.configService.get('BACKEND_URL') || 'https://miniapp-api.fileflow.uz';
        const webhookUrl = `${backendUrl}/api/v1/store/telegram/webhook/${tenantId}`;
        const url = `https://api.telegram.org/bot${botToken}/setWebhook`;
        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    url: webhookUrl,
                    allowed_updates: ['message', 'my_chat_member', 'chat_member'],
                }),
                signal: AbortSignal.timeout(10000),
            });
            const data = (await response.json());
            if (!data.ok) {
                this.logger.error(`Failed to set Telegram webhook for tenant ${tenantId}: ${data.description}`);
                return false;
            }
            this.logger.log(`Successfully set Telegram webhook for tenant ${tenantId} to ${webhookUrl}`);
            return true;
        }
        catch (error) {
            const errMsg = error.cause?.message || error.message || error;
            this.logger.warn(`Could not configure Telegram webhook for tenant ${tenantId}: ${errMsg}`);
            return false;
        }
    }
    validateInitData(initData, botToken) {
        try {
            const params = new URLSearchParams(initData);
            const hash = params.get('hash');
            if (!hash) {
                this.logger.warn('InitData validation failed: missing hash');
                return false;
            }
            params.delete('hash');
            const sortedKeys = Array.from(params.keys()).sort();
            const dataCheckString = sortedKeys
                .map((key) => `${key}=${params.get(key)}`)
                .join('\n');
            const authDate = params.get('auth_date');
            if (authDate) {
                const authTimestamp = parseInt(authDate, 10);
                const currentTimestamp = Math.floor(Date.now() / 1000);
                const ONE_DAY_SECONDS = 86400;
                if (currentTimestamp - authTimestamp > ONE_DAY_SECONDS) {
                    this.logger.warn('InitData validation failed: data is older than 24 hours');
                    return false;
                }
            }
            const secretKey = crypto
                .createHmac('sha256', 'WebAppData')
                .update(botToken)
                .digest();
            const calculatedHash = crypto
                .createHmac('sha256', secretKey)
                .update(dataCheckString)
                .digest('hex');
            return calculatedHash === hash;
        }
        catch (error) {
            this.logger.error('Error during initData validation:', error);
            return false;
        }
    }
    async sendOrderNotification(botToken, chatId, text) {
        const url = `https://api.telegram.org/bot${botToken}/sendMessage`;
        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    chat_id: chatId,
                    text: text,
                    parse_mode: 'HTML',
                }),
            });
            const data = (await response.json());
            if (!data.ok) {
                this.logger.error(`Failed to send order notification to chat ${chatId}: ${data.description}`);
                return false;
            }
            return true;
        }
        catch (error) {
            this.logger.error(`Error sending telegram notification to chat ${chatId}:`, error);
            return false;
        }
    }
    async getMe(botToken) {
        try {
            const res = await fetch(`https://api.telegram.org/bot${botToken}/getMe`);
            return (await res.json());
        }
        catch (err) {
            this.logger.error('Error in getMe:', err);
            return { ok: false, description: err.message };
        }
    }
    async getChat(botToken, chatId) {
        try {
            const res = await fetch(`https://api.telegram.org/bot${botToken}/getChat?chat_id=${chatId}`);
            return (await res.json());
        }
        catch (err) {
            this.logger.error(`Error in getChat for ${chatId}:`, err);
            return { ok: false, description: err.message };
        }
    }
    async discoverGroupFromUpdates(tenantId, botToken) {
        try {
            await fetch(`https://api.telegram.org/bot${botToken}/deleteWebhook?drop_pending_updates=false`);
            const res = await fetch(`https://api.telegram.org/bot${botToken}/getUpdates?limit=100&allowed_updates=["message","my_chat_member","chat_member"]`);
            const data = (await res.json());
            let detectedGroup = null;
            if (data.ok && Array.isArray(data.result)) {
                for (const update of data.result.reverse()) {
                    const chat = update.my_chat_member?.chat || update.chat_member?.chat || update.message?.chat;
                    if (chat && (chat.type === 'group' || chat.type === 'supergroup') && chat.id < 0) {
                        detectedGroup = {
                            id: chat.id,
                            title: chat.title || 'Telegram Guruhi',
                        };
                        break;
                    }
                }
            }
            await this.setBotWebhook(tenantId, botToken);
            return detectedGroup;
        }
        catch (err) {
            this.logger.error('Error in discoverGroupFromUpdates:', err);
            await this.setBotWebhook(tenantId, botToken);
            return null;
        }
    }
};
exports.TelegramService = TelegramService;
exports.TelegramService = TelegramService = TelegramService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], TelegramService);
//# sourceMappingURL=telegram.service.js.map