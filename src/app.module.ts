import {Module} from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { ProductPricingInterceptor } from './common/interceptors/product-pricing.interceptor';
import {UserModule} from './user/user.module';
import {ConfigModule, ConfigService} from '@nestjs/config'
import {MongooseModule} from "@nestjs/mongoose";
import {getMongoDbConfig} from "./config/mongo.config";
import {AuthModule} from './auth/auth.module';
import {ServeStaticModule} from "@nestjs/serve-static";
import {join} from 'path';
import {FileModule} from './file/file.module';
import {ScheduleModule} from "@nestjs/schedule";
import {TenantModule} from './modules/tenant/tenant.module';
import {CategoryModule} from './modules/category/category.module';
import {ProductModule} from './modules/product/product.module';
import {OrderModule} from './modules/order/order.module';
import {TelegramModule} from './modules/telegram/telegram.module';
import {BannerModule} from './modules/banner/banner.module';
import {ClientModule} from './modules/client/client.module';
import {DashboardModule} from './modules/dashboard/dashboard.module';
import {PartnerModule} from './modules/partner/partner.module';
import {CommentModule} from './modules/comment/comment.module';
import {BasketModule} from './modules/basket/basket.module';
import {PosModule} from './modules/pos/pos.module';
import {TranslateModule} from './modules/translate/translate.module';


@Module({
    imports: [
        ScheduleModule.forRoot(),
        ConfigModule.forRoot(),
        ServeStaticModule.forRoot(
            {
                rootPath: join(__dirname, '..', 'swagger-static'),
                serveRoot: process.env.NODE_ENV === 'development' ? '/' : '/swagger',
            },
            {
                rootPath: join(__dirname, '..', 'medias'),
                serveRoot: '/medias',
            },
        ),
        MongooseModule.forRootAsync({
            imports: [ConfigModule],

            inject: [ConfigService],
            useFactory: getMongoDbConfig
        }),
        UserModule,
        AuthModule,
        FileModule,
        TelegramModule,
        TenantModule,
        CategoryModule,
        ProductModule,
        OrderModule,
        BannerModule,
        ClientModule,
        DashboardModule,
        PartnerModule,
        CommentModule,
        BasketModule,
        PosModule,
        TranslateModule,
    ],
    providers: [
        {
            provide: APP_INTERCEPTOR,
            useClass: ProductPricingInterceptor,
        },
    ],
})
export class AppModule {}

