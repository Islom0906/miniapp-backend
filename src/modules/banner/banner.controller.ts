import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
  Req,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { BannerService } from './banner.service';
import { CreateBannerDto, UpdateBannerDto, ReorderBannerDto } from './dto';
import { JwtAuthGuard } from '../../auth/guards/jwt.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { TenantScopeGuard } from '../../auth/guards/tenant-scope.guard';
import { Roles } from '../../auth/decorators/roles.decorator';

@ApiTags('Banners - Tenant Admin')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard, TenantScopeGuard)
@Roles('TENANT_ADMIN')
@Controller('tenant-admin/banners')
export class BannerController {
  constructor(private readonly bannerService: BannerService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new banner' })
  @ApiResponse({
    status: 201,
    description: 'Banner created successfully',
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  create(@Body() createBannerDto: CreateBannerDto) {
    return this.bannerService.create(createBannerDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all banners for the tenant' })
  @ApiResponse({
    status: 200,
    description: 'Returns all banners',
  })
  @ApiQuery({
    name: 'tenantId',
    required: false,
    description: 'Auto-scoped to current user tenant',
  })
  findAll(@Req() req: any, @Query('tenantId') tenantId?: string) {
    const activeTenantId = tenantId || req.user.tenantId?.toString();
    return this.bannerService.findAll(activeTenantId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a banner by ID' })
  @ApiResponse({
    status: 200,
    description: 'Returns the banner',
  })
  @ApiResponse({ status: 404, description: 'Banner not found' })
  @ApiParam({ name: 'id', description: 'Banner ID' })
  @ApiQuery({
    name: 'tenantId',
    required: false,
    description: 'Auto-scoped to current user tenant',
  })
  findOne(@Param('id') id: string, @Req() req: any, @Query('tenantId') tenantId?: string) {
    const activeTenantId = tenantId || req.user.tenantId?.toString();
    return this.bannerService.findOne(id, activeTenantId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a banner' })
  @ApiResponse({
    status: 200,
    description: 'Banner updated successfully',
  })
  @ApiResponse({ status: 404, description: 'Banner not found' })
  @ApiParam({ name: 'id', description: 'Banner ID' })
  @ApiQuery({
    name: 'tenantId',
    required: false,
    description: 'Auto-scoped to current user tenant',
  })
  update(
    @Param('id') id: string,
    @Body() updateBannerDto: UpdateBannerDto,
    @Req() req: any,
    @Query('tenantId') tenantId?: string,
  ) {
    const activeTenantId = tenantId || req.user.tenantId?.toString();
    return this.bannerService.update(id, updateBannerDto, activeTenantId);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a banner' })
  @ApiResponse({
    status: 200,
    description: 'Banner deleted successfully',
  })
  @ApiResponse({ status: 404, description: 'Banner not found' })
  @ApiParam({ name: 'id', description: 'Banner ID' })
  @ApiQuery({
    name: 'tenantId',
    required: false,
    description: 'Auto-scoped to current user tenant',
  })
  remove(@Param('id') id: string, @Req() req: any, @Query('tenantId') tenantId?: string) {
    const activeTenantId = tenantId || req.user.tenantId?.toString();
    return this.bannerService.remove(id, activeTenantId);
  }

  @Patch(':id/toggle-active')
  @ApiOperation({ summary: 'Toggle banner active status' })
  @ApiResponse({
    status: 200,
    description: 'Banner status toggled successfully',
  })
  @ApiResponse({ status: 404, description: 'Banner not found' })
  @ApiParam({ name: 'id', description: 'Banner ID' })
  @ApiQuery({
    name: 'tenantId',
    required: false,
    description: 'Auto-scoped to current user tenant',
  })
  toggleActive(@Param('id') id: string, @Req() req: any, @Query('tenantId') tenantId?: string) {
    const activeTenantId = tenantId || req.user.tenantId?.toString();
    return this.bannerService.toggleActive(id, activeTenantId);
  }

  @Patch(':id/reorder')
  @ApiOperation({ summary: 'Reorder banner display position' })
  @ApiResponse({
    status: 200,
    description: 'Banner reordered successfully',
  })
  @ApiResponse({ status: 404, description: 'Banner not found' })
  @ApiParam({ name: 'id', description: 'Banner ID' })
  @ApiQuery({
    name: 'tenantId',
    required: false,
    description: 'Auto-scoped to current user tenant',
  })
  reorder(
    @Param('id') id: string,
    @Body() dto: ReorderBannerDto,
    @Req() req: any,
    @Query('tenantId') tenantId?: string,
  ) {
    const activeTenantId = tenantId || req.user.tenantId?.toString();
    return this.bannerService.reorder(id, dto.displayOrder, activeTenantId);
  }
}
