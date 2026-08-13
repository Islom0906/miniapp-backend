import { Controller, Get, Patch, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { Roles } from '../../auth/decorators/roles.decorator';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { TenantScopeGuard } from '../../auth/guards/tenant-scope.guard';
import { JwtAuthGuard } from '../../auth/guards/jwt.guard';
import { UpdateSearchStatisticDto } from './dto/update-search-statistic.dto';

@ApiTags('Tenant Admin Dashboard')
@ApiBearerAuth()
@Controller('tenant-admin/dashboard')
@UseGuards(JwtAuthGuard, RolesGuard, TenantScopeGuard)
@Roles('TENANT_ADMIN')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('stats')
  @ApiOperation({ summary: 'Get dashboard statistics for the scoped tenant within a date range' })
  async getStats(
    @Query('tenantId') tenantId: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.dashboardService.getStats(tenantId, from, to);
  }

  @Get('popular-searches')
  @ApiOperation({ summary: 'Get popular search queries for the scoped tenant' })
  async getPopularSearches(
    @Query('tenantId') tenantId: string,
    @Query('limit') limit?: string,
  ) {
    return this.dashboardService.getPopularSearches(tenantId, limit ? Number(limit) : 10);
  }

  @Get('popular-products')
  @ApiOperation({ summary: 'Get popular products (by view count) for the scoped tenant' })
  async getPopularProducts(
    @Query('tenantId') tenantId: string,
    @Query('limit') limit?: string,
  ) {
    return this.dashboardService.getPopularProducts(tenantId, limit ? Number(limit) : 10);
  }

  @Patch('popular-searches/:id/toggle')
  @ApiOperation({ summary: 'Toggle popular search query active status' })
  async togglePopularSearch(
    @Param('id') id: string,
    @Query('tenantId') tenantId: string,
  ) {
    return this.dashboardService.togglePopularSearch(id, tenantId);
  }

  @Patch('popular-searches/:id')
  @ApiOperation({ summary: 'Update popular search query active status' })
  async updatePopularSearch(
    @Param('id') id: string,
    @Body() updateSearchStatisticDto: UpdateSearchStatisticDto,
    @Query('tenantId') tenantId: string,
  ) {
    return this.dashboardService.updatePopularSearch(id, tenantId, updateSearchStatisticDto.isActive);
  }
}
