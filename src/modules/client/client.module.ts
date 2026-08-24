import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ClientService } from './client.service';
import { ClientAuthStorefrontController, ClientProfileStorefrontController, ClientFavoritesStorefrontController } from './client-storefront.controller';
import { ClientTelegramWebhookController } from './telegram-webhook.controller';
import { ClientAdminController } from './client-admin.controller';
import { ClientSubscriptionController } from './client-subscription.controller';
import { ClientSubscriptionService } from './client-subscription.service';
import { Client, ClientSchema } from './schemas/client.schema';
import { BotSession, BotSessionSchema } from './schemas/bot-session.schema';
import { ClientSubscription, ClientSubscriptionSchema } from './schemas/client-subscription.schema';
import { Product, ProductSchema } from '../product/schemas/product.schema';
import { Tenant, TenantSchema } from '../tenant/schemas/tenant.schema';
import { TelegramModule } from '../telegram/telegram.module';
import { AuthModule } from '../../auth/auth.module';
import { BasketModule } from '../basket/basket.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Client.name, schema: ClientSchema },
      { name: BotSession.name, schema: BotSessionSchema },
      { name: ClientSubscription.name, schema: ClientSubscriptionSchema },
      { name: Product.name, schema: ProductSchema },
      { name: Tenant.name, schema: TenantSchema },
    ]),
    TelegramModule,
    AuthModule,
    BasketModule,
  ],
  controllers: [
    ClientAuthStorefrontController,
    ClientProfileStorefrontController,
    ClientFavoritesStorefrontController,
    ClientTelegramWebhookController,
    ClientAdminController,
    ClientSubscriptionController,
  ],
  providers: [ClientService, ClientSubscriptionService],
  exports: [ClientService, ClientSubscriptionService],
})
export class ClientModule {}

