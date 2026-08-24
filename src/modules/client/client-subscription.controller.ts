import { Controller, Get, Post, Delete, Body, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ClientSubscriptionService } from './client-subscription.service';
import { UpdateSubscriptionDto } from './dto/subscribe.dto';
import { ClientJwtAuthGuard } from '../../auth/guards/client-jwt.guard';
import { CurrentClient } from './client-storefront.controller';
import { ClientDocument } from './schemas/client.schema';

@ApiTags('Storefront - Subscriptions')
@Controller('v1/store/subscriptions')
@ApiBearerAuth()
@UseGuards(ClientJwtAuthGuard)
export class ClientSubscriptionController {
  constructor(private readonly subscriptionService: ClientSubscriptionService) {}

  @Get()
  @ApiOperation({ summary: 'Get current client notification subscription filters' })
  async getSubscription(@CurrentClient() client: ClientDocument) {
    return this.subscriptionService.getSubscription(
      client.tenantId.toString(),
      client._id.toString(),
    );
  }

  @Post()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Create or update client notification subscription filters' })
  async updateSubscription(
    @CurrentClient() client: ClientDocument,
    @Body() dto: UpdateSubscriptionDto,
  ) {
    return this.subscriptionService.updateSubscription(
      client.tenantId.toString(),
      client._id.toString(),
      dto,
    );
  }

  @Delete()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete client notification subscription filters' })
  async deleteSubscription(@CurrentClient() client: ClientDocument) {
    await this.subscriptionService.deleteSubscription(
      client.tenantId.toString(),
      client._id.toString(),
    );
  }
}
