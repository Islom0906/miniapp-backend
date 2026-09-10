import { Controller, Post, Body, Param, HttpCode, HttpStatus, Logger } from '@nestjs/common';
import { ApiExcludeController, ApiOperation } from '@nestjs/swagger';
import { ClientService } from './client.service';
import { TelegramService } from '../telegram/telegram.service';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Tenant, TenantDocument } from '../tenant/schemas/tenant.schema';

@ApiExcludeController()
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

    if (!update) {
      return { ok: true };
    }

    // 1. Handle bot group membership/admin status changes (my_chat_member or chat_member)
    const chatMemberUpdate = update.my_chat_member || update.chat_member;
    if (chatMemberUpdate) {
      const chat = chatMemberUpdate.chat;
      const chatType = chat?.type;
      const newStatus = chatMemberUpdate.new_chat_member?.status;
      const chatId = chat?.id;
      const chatTitle = chat?.title || 'Telegram Guruhi';
      const isBot = chatMemberUpdate.new_chat_member?.user?.is_bot;

      // Only handle groups and supergroups (groups always have negative chat ID)
      if (chatId && chatId < 0 && (chatType === 'group' || chatType === 'supergroup') && (update.my_chat_member || isBot)) {
        try {
          const tenant = await this.tenantModel.findOne({
            _id: new Types.ObjectId(tenantId),
            isDeleted: { $ne: true },
          });

          if (tenant) {
            if (newStatus === 'administrator') {
              // Automatically link group to tenant
              tenant.telegramGroupId = chatId;
              tenant.telegramGroupTitle = chatTitle;
              await tenant.save();

              this.logger.log(`Linked Telegram Group ${chatId} (${chatTitle}) to tenant ${tenantId}`);

              if (tenant.botToken) {
                const welcomeGroupMsg = `✅ <b>Guruh muvaffaqiyatli bog'landi!</b>\n\nUshbu guruh <b>${tenant.name}</b> do'koniga biriktirildi. Yangi buyurtmalar va status o'zgarishlari to'g'ridan-to'g'ri shu yerga yuboriladi.`;
                await this.telegramService.sendOrderNotification(tenant.botToken, chatId, welcomeGroupMsg);
              }
            } else if (newStatus === 'left' || newStatus === 'kicked' || newStatus === 'restricted') {
              // Unlink group if bot was removed or admin rights were revoked
              if (tenant.telegramGroupId === chatId) {
                tenant.telegramGroupId = null as any;
                tenant.telegramGroupTitle = null as any;
                await tenant.save();
                this.logger.log(`Unlinked Telegram Group ${chatId} from tenant ${tenantId}`);
              }
            }
          }
        } catch (error) {
          this.logger.error(`Error handling chat member update for tenant ${tenantId}:`, error);
        }
      }
      return { ok: true };
    }

    // 2. Handle supergroup migration
    if (update.message?.migrate_to_chat_id) {
      const newChatId = update.message.migrate_to_chat_id;
      try {
        const tenant = await this.tenantModel.findOne({
          _id: new Types.ObjectId(tenantId),
          isDeleted: { $ne: true },
        });
        if (tenant) {
          tenant.telegramGroupId = newChatId;
          await tenant.save();
          this.logger.log(`Updated group migration to ${newChatId} for tenant ${tenantId}`);
        }
      } catch (error) {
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
    const chatType = message.chat?.type; // 'private' | 'group' | 'supergroup' | 'channel'
    const text = message.text;
    const contact = message.contact;

    // 3. Handle bot added to group as normal member (prompt for admin)
    if (message.new_chat_members && Array.isArray(message.new_chat_members)) {
      const hasBot = message.new_chat_members.some((m: any) => m.is_bot);
      if (hasBot && chatId) {
        try {
          const tenant = await this.tenantModel.findOne({
            _id: new Types.ObjectId(tenantId),
            isDeleted: { $ne: true },
          });
          if (tenant && tenant.botToken && !tenant.telegramGroupId) {
            const promptAdminMsg = `👋 <b>Assalomu alaykum!</b>\n\nBuyurtmalar haqidagi bildirishnomalarni ushbu guruhga qabul qilish uchun, iltimos, botga <b>Administrator</b> huquqini bering.`;
            await this.telegramService.sendOrderNotification(tenant.botToken, chatId, promptAdminMsg);
          }
        } catch (error) {
          this.logger.error(`Error handling new_chat_members for tenant ${tenantId}:`, error);
        }
      }
    }

    if (!telegramId || !chatId) {
      return { ok: true };
    }

    // 4. Handle Group messages and commands (e.g. /connect, /start in group)
    if (chatType === 'group' || chatType === 'supergroup') {
      const chatTitle = message.chat?.title || 'Telegram Guruhi';

      if (text && (text.startsWith('/connect') || text.startsWith('/start') || text.startsWith('/bind') || text.startsWith('/link') || text.startsWith('/status'))) {
        try {
          const tenant = await this.tenantModel.findOne({
            _id: new Types.ObjectId(tenantId),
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
        } catch (error) {
          this.logger.error(`Error connecting group ${chatId} for tenant ${tenantId}:`, error);
        }
      }
      return { ok: true };
    }

    // A. Check if the user shared their contact (Private Chat)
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

    // B. Check if the command is start (Private Chat)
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
