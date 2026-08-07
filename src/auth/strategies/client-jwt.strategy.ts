import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Client, ClientDocument } from '../../modules/client/schemas/client.schema';

@Injectable()
export class ClientJwtStrategy extends PassportStrategy(Strategy, 'client-jwt') {
  constructor(
    private readonly configService: ConfigService,
    @InjectModel(Client.name) private readonly clientModel: Model<ClientDocument>,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('SECRET_JWT'),
    });
  }

  async validate(payload: { clientId: string; tenantId: string; role: string }) {
    if (payload.role !== 'CLIENT') {
      throw new UnauthorizedException('Ruxsat etilmagan rol');
    }
    const client = await this.clientModel.findOne({
      _id: payload.clientId,
      tenantId: payload.tenantId,
      isBlocked: { $ne: true },
    });
    if (!client) {
      throw new UnauthorizedException('Mijoz bloklangan yoki topilmadi');
    }
    return client;
  }
}
