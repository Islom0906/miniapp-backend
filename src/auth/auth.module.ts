import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from '../user/user.model';
import { Tenant, TenantSchema } from '../modules/tenant/schemas/tenant.schema';
import { Client, ClientSchema } from '../modules/client/schemas/client.schema';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { getJWTConfig } from '../config/jwt.config';
import { JwtStrategy } from './strategies/jwt.strategy';
import { ClientJwtStrategy } from './strategies/client-jwt.strategy';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Tenant.name, schema: TenantSchema },
      { name: Client.name, schema: ClientSchema },
    ]),
    ConfigModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: getJWTConfig,
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy, ClientJwtStrategy],
  exports: [AuthService, JwtModule, ClientJwtStrategy],
})
export class AuthModule {}