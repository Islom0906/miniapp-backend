import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';

@Injectable()
export class TelegramService {
  private readonly logger = new Logger(TelegramService.name);

  constructor(private readonly configService: ConfigService) {}

  /**
   * Configures the bot's menu button to open the Web App for the given tenant.
   * Calls: POST https://api.telegram.org/bot{botToken}/setChatMenuButton
   */
  async setBotMenuButton(tenantId: string, botToken: string): Promise<boolean> {
    const url = `https://api.telegram.org/bot${botToken}/setChatMenuButton`;
    const baseUrl = this.configService.get<string>('WEBAPP_URL') || 'http://localhost:4100';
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

      const data = (await response.json()) as { ok: boolean; description?: string };
      if (!data.ok) {
        this.logger.error(`Failed to set Telegram menu button for tenant ${tenantId}: ${data.description}`);
        return false;
      }

      this.logger.log(`Successfully set Telegram menu button for tenant ${tenantId} to ${webAppUrl}`);
      return true;
    } catch (error: any) {
      const errMsg = error.cause?.message || error.message || error;
      this.logger.warn(`Could not configure Telegram menu button for tenant ${tenantId}: ${errMsg}`);
      return false;
    }
  }

  /**
   * Configures the bot's Webhook URL for the given tenant.
   * Calls: POST https://api.telegram.org/bot{botToken}/setWebhook
   */
  async setBotWebhook(tenantId: string, botToken: string): Promise<boolean> {
    const backendUrl = this.configService.get<string>('BACKEND_URL') || 'https://miniapp-api.fileflow.uz';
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

      const data = (await response.json()) as { ok: boolean; description?: string };
      if (!data.ok) {
        this.logger.error(`Failed to set Telegram webhook for tenant ${tenantId}: ${data.description}`);
        return false;
      }

      this.logger.log(`Successfully set Telegram webhook for tenant ${tenantId} to ${webhookUrl}`);
      return true;
    } catch (error: any) {
      const errMsg = error.cause?.message || error.message || error;
      this.logger.warn(`Could not configure Telegram webhook for tenant ${tenantId}: ${errMsg}`);
      return false;
    }
  }


  /**
   * Validates the Telegram Mini App initData signature using HMAC-SHA256 and the bot token.
   * Ref: https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app
   */
  validateInitData(initData: string, botToken: string): boolean {
    try {
      const params = new URLSearchParams(initData);
      const hash = params.get('hash');
      if (!hash) {
        this.logger.warn('InitData validation failed: missing hash');
        return false;
      }

      // Remove the hash parameter from validation
      params.delete('hash');

      // Sort parameters alphabetically
      const sortedKeys = Array.from(params.keys()).sort();

      // Construct data check string
      const dataCheckString = sortedKeys
        .map((key) => `${key}=${params.get(key)}`)
        .join('\n');

      // Check auth_date to prevent replay attacks (allowing 24 hours skew)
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

      // Secret key is HMAC-SHA256 of botToken using the string "WebAppData" as key
      const secretKey = crypto
        .createHmac('sha256', 'WebAppData')
        .update(botToken)
        .digest();

      // Calculated hash is HMAC-SHA256 of dataCheckString using secretKey as key
      const calculatedHash = crypto
        .createHmac('sha256', secretKey)
        .update(dataCheckString)
        .digest('hex');

      return calculatedHash === hash;
    } catch (error) {
      this.logger.error('Error during initData validation:', error);
      return false;
    }
  }

  /**
   * Sends an HTML format order notification to the store owner's chat via the Bot API.
   */
  async sendOrderNotification(botToken: string, chatId: number, text: string): Promise<boolean> {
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

      const data = (await response.json()) as { ok: boolean; description?: string };
      if (!data.ok) {
        this.logger.error(`Failed to send order notification to chat ${chatId}: ${data.description}`);
        return false;
      }
      return true;
    } catch (error) {
      this.logger.error(`Error sending telegram notification to chat ${chatId}:`, error);
      return false;
    }
  }

  /**
   * Fetches bot information from Telegram.
   */
  async getMe(botToken: string): Promise<{ ok: boolean; result?: any; description?: string }> {
    try {
      const res = await fetch(`https://api.telegram.org/bot${botToken}/getMe`);
      return (await res.json()) as any;
    } catch (err: any) {
      this.logger.error('Error in getMe:', err);
      return { ok: false, description: err.message };
    }
  }

  /**
   * Fetches chat information from Telegram.
   */
  async getChat(botToken: string, chatId: number | string): Promise<{ ok: boolean; result?: any; description?: string }> {
    try {
      const res = await fetch(`https://api.telegram.org/bot${botToken}/getChat?chat_id=${chatId}`);
      return (await res.json()) as any;
    } catch (err: any) {
      this.logger.error(`Error in getChat for ${chatId}:`, err);
      return { ok: false, description: err.message };
    }
  }

  /**
   * Tries to discover group ID by polling pending updates and re-attaching webhook.
   */
  async discoverGroupFromUpdates(tenantId: string, botToken: string): Promise<{ id: number; title: string } | null> {
    try {
      // 1. Temporarily delete webhook without dropping pending updates
      await fetch(`https://api.telegram.org/bot${botToken}/deleteWebhook?drop_pending_updates=false`);

      // 2. Fetch recent updates
      const res = await fetch(`https://api.telegram.org/bot${botToken}/getUpdates?limit=100&allowed_updates=["message","my_chat_member","chat_member"]`);
      const data = (await res.json()) as any;

      let detectedGroup: { id: number; title: string } | null = null;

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

      // 3. Re-enable webhook
      await this.setBotWebhook(tenantId, botToken);

      return detectedGroup;
    } catch (err) {
      this.logger.error('Error in discoverGroupFromUpdates:', err);
      // Ensure webhook is restored
      await this.setBotWebhook(tenantId, botToken);
      return null;
    }
  }
}
