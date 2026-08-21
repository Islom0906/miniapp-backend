import { Controller, Post, Body, Param, HttpCode, HttpStatus, Logger } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { ClientService } from './client.service';
import { TelegramService } from '../telegram/telegram.service';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Tenant, TenantDocument } from '../tenant/schemas/tenant.schema';

@ApiTags('Storefront - Telegram Webhook')
@Controller('v1/store/telegram')
export class ClientTelegramWebhookController {
  private readonly logger = new Logger(ClientTelegramWebhookController.name);

  constructor(
    private readonly clientService: ClientService,
    private readonly telegramService: TelegramService,
    @InjectModel(Tenant.name) private readonly tenantModel: Model<TenantDocument>,
  ) {}

  @Post('webhook/:tenantId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Telegram Webhook handler for bot updates' })
  async handleWebhook(
    @Param('tenantId') tenantId: string,
    @Body() update: any,
  ) {
    this.logger.log(`Received telegram update for tenant ${tenantId}`);

    if (!update || !update.message) {
      return { ok: true };
    }

    const { message } = update;
    const telegramId = message.from?.id;
    const chatId = message.chat?.id;
    const text = message.text;
    const contact = message.contact;

    if (!telegramId || !chatId) {
      return { ok: true };
    }

    // A. Check if the user shared their contact
    if (contact) {
      // Security: ensure the contact is actually from the sender
      if (contact.user_id && contact.user_id !== telegramId) {
        try {
          const tenant = await this.tenantModel.findOne({ _id: new Types.ObjectId(tenantId), isDeleted: { $ne: true } });
          if (tenant && tenant.botToken) {
            await this.telegramService.sendOrderNotification(
              tenant.botToken,
              chatId,
              `⚠️ Iltimos, faqat o'zingizning telefon raqamingizni yuborish uchun tugmani bosing.`
            );
          }
        } catch {}
        return { ok: true };
      }

      try {
        const code = await this.clientService.handleContactShareAndGenerateOtp(tenantId, telegramId, contact.phone_number);
        if (code) {
          const tenant = await this.tenantModel.findOne({ _id: new Types.ObjectId(tenantId), isDeleted: { $ne: true } });
          if (tenant && tenant.botToken) {
            const successMsg = `🔒 <b>Parolni tiklash</b>\n\nProfilingiz botga muvaffaqiyatli bog'landi.\n\nSizning tasdiqlash kodingiz: <code>${code}</code>\nUshbu kod 5 daqiqa davomida faol bo'ladi.`;
            await this.telegramService.sendOrderNotification(tenant.botToken, chatId, successMsg);
          }
        }
      } catch (error) {
        try {
          const tenant = await this.tenantModel.findOne({ _id: new Types.ObjectId(tenantId), isDeleted: { $ne: true } });
          if (tenant && tenant.botToken) {
            await this.telegramService.sendOrderNotification(tenant.botToken, chatId, `❌ Xatolik: ${error.message}`);
          }
        } catch {}
      }
      return { ok: true };
    }

    // B. Check if the command is start
    if (text && text.startsWith('/start')) {
      try {
        const tenant = await this.tenantModel.findOne({ _id: new Types.ObjectId(tenantId), isDeleted: { $ne: true } });
        if (!tenant) {
          this.logger.warn(`Tenant not found for ID: ${tenantId}`);
          return { ok: true };
        }

        const parts = text.split(' ');
        const startParam = parts[1]; // e.g., "reset"

        if (startParam === 'reset') {
          // 1. Create a temporary reset session
          await this.clientService.createResetSession(telegramId, tenantId);

          // 2. Show Share Contact keyboard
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

        // Standard Welcome flow
        // 1. Pre-create or find the client profile with telegramId (isActive: false)
        await this.clientService.findOrCreateFromTelegramStart(tenantId, telegramId);

        // 2. Send welcome message
        const welcomeMessage = `👋 <b>Assalomu alaykum, ${message.from.first_name || 'Mijoz'}!</b>\n\nDo'konimiz botiga xush kelibsiz. Do'konimizdan xarid qilish uchun pastdagi "Open Store" tugmasini bosing yoki quyidagi havola orqali kiring.`;
        if (tenant.botToken) {
          await this.telegramService.sendOrderNotification(tenant.botToken, chatId, welcomeMessage);
        }
      } catch (error) {
        this.logger.error(`Error handling /start command for tenant ${tenantId}:`, error);
      }
    }

    return { ok: true };
  }
}
