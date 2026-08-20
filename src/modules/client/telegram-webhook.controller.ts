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

    if (!telegramId || !chatId) {
      return { ok: true };
    }

    // Check if the command is start
    if (text && text.startsWith('/start')) {
      try {
        const tenant = await this.tenantModel.findOne({ _id: new Types.ObjectId(tenantId), isDeleted: { $ne: true } });
        if (!tenant) {
          this.logger.warn(`Tenant not found for ID: ${tenantId}`);
          return { ok: true };
        }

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
