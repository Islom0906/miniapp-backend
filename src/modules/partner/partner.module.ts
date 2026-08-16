import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PartnerService } from './partner.service';
import { PartnerController } from './partner.controller';
import { PartnerPublicController } from './partner-public.controller';
import { Partner, PartnerSchema } from './schemas/partner.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Partner.name, schema: PartnerSchema }]),
  ],
  controllers: [PartnerController, PartnerPublicController],
  providers: [PartnerService],
  exports: [PartnerService],
})
export class PartnerModule {}
