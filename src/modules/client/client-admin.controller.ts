import { Controller, Get, Patch, Param, Body, Query, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ClientService } from './client.service';
import { Roles } from '../../auth/decorators/roles.decorator';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { TenantScopeGuard } from '../../auth/guards/tenant-scope.guard';
import { JwtAuthGuard } from '../../auth/guards/jwt.guard';
import { BasketService } from '../basket/basket.service';

@ApiTags('Tenant Admin Clients')
@ApiBearerAuth()
@Controller('tenant-admin/clients')
@UseGuards(JwtAuthGuard, RolesGuard, TenantScopeGuard)
@Roles('TENANT_ADMIN')
export class ClientAdminController {
  constructor(
    private readonly clientService: ClientService,
    private readonly basketService: BasketService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get all clients of the scoped tenant' })
  async getClients(@Query('tenantId') tenantId: string) {
    return this.clientService.findAllByTenant(tenantId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get single client details by ID' })
  async getClient(
    @Query('tenantId') tenantId: string,
    @Param('id') id: string,
  ) {
    const client = await this.clientService.findOneByTenant(tenantId, id);
    const basket = await this.basketService.getOrCreateBasket(id, tenantId);
    return {
      ...client.toJSON(),
      basket: basket.toJSON(),
    };
  }

  @Get(':id/basket')
  @ApiOperation({ summary: 'Get client basket by ID (for admin sidebar detailed view)' })
  async getClientBasket(
    @Query('tenantId') tenantId: string,
    @Param('id') id: string,
  ) {
    return this.basketService.getOrCreateBasket(id, tenantId);
  }

  @Patch(':id/block')
  @ApiOperation({ summary: 'Block or unblock a client' })
  async toggleBlock(
    @Query('tenantId') tenantId: string,
    @Param('id') id: string,
    @Body('isBlocked') isBlocked: boolean,
  ) {
    return this.clientService.toggleBlock(tenantId, id, isBlocked);
  }
}
