import { Controller, Get, Post, Put, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { TenantService } from './tenant.service';
import { CreateTenantWithAdminDto, UpdateTenantWithAdminDto } from './dto/create-tenant.dto';
import { UpdateSalesChannelDto } from './dto/update-sales-channel.dto';
import { Roles } from '../../auth/decorators/roles.decorator';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { JwtAuthGuard } from '../../auth/guards/jwt.guard';

@ApiTags('Super Admin')
@Controller('super-admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('SUPER_ADMIN')
export class SuperAdminController {
  constructor(private readonly tenantService: TenantService) {}

  @Post('tenants')
  @ApiOperation({ summary: 'Register a new Tenant and create its TENANT_ADMIN' })
  async createTenantWithAdmin(@Body() dto: CreateTenantWithAdminDto) {
    return this.tenantService.createWithAdmin(dto);
  }

  @Get('tenants')
  @ApiOperation({ summary: 'List all stores/tenants' })
  async findAllTenants() {
    return this.tenantService.findAll();
  }

  @Get('tenants/cards')
  @ApiOperation({ summary: 'Get all tenants with summary stats for card view' })
  async getTenantsCards() {
    return this.tenantService.getTenantsWithStats();
  }

  @Get('tenants/:id/dashboard')
  @ApiOperation({ summary: 'Get detailed dashboard for a specific tenant (super admin view)' })
  async getTenantDashboard(
    @Param('id') tenantId: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.tenantService.getTenantDashboard(tenantId, from, to);
  }

  @Patch('tenants/:id/status')
  @ApiOperation({ summary: 'Update tenant subscription status' })
  async updateStatus(
    @Param('id') id: string,
    @Body('status') status: 'ACTIVE' | 'PAUSED' | 'EXPIRED',
  ) {
    return this.tenantService.updateStatus(id, status);
  }

  @Patch('tenants/:id')
  @ApiOperation({ summary: 'Update tenant and its admin user details' })
  async updateTenant(
    @Param('id') id: string,
    @Body() dto: UpdateTenantWithAdminDto,
  ) {
    return this.tenantService.updateWithAdmin(id, dto);
  }

  @Put('tenants/:id/sales-channel')
  @ApiOperation({ summary: 'Update tenant sales channel mode (pos_only, online_only, hybrid)' })
  async updateSalesChannel(
    @Param('id') id: string,
    @Body() dto: UpdateSalesChannelDto,
  ) {
    return this.tenantService.updateSalesChannel(id, dto.salesChannelMode);
  }

  @Delete('tenants/:id')
  @ApiOperation({ summary: 'Delete a tenant' })
  async deleteTenant(@Param('id') id: string) {
    return this.tenantService.remove(id);
  }
}
