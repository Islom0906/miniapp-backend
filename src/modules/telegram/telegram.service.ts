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
      });

      const data = (await response.json()) as { ok: boolean; description?: string };
      if (!data.ok) {
        this.logger.error(`Failed to set Telegram menu button for tenant ${tenantId}: ${data.description}`);
        return false;
      }

      this.logger.log(`Successfully set Telegram menu button for tenant ${tenantId} to ${webAppUrl}`);
      return true;
    } catch (error) {
      this.logger.error(`Error configuring Telegram menu button for tenant ${tenantId}:`, error);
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
      });

      const data = (await response.json()) as { ok: boolean; description?: string };
      if (!data.ok) {
        this.logger.error(`Failed to set Telegram webhook for tenant ${tenantId}: ${data.description}`);
        return false;
      }

      this.logger.log(`Successfully set Telegram webhook for tenant ${tenantId} to ${webhookUrl}`);
      return true;
    } catch (error) {
      this.logger.error(`Error configuring Telegram webhook for tenant ${tenantId}:`, error);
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
}
