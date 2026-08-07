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
  findAll(@Query('tenantId') tenantId: string) {
    return this.bannerService.findAll(tenantId);
  }

  @Get('active')
  @ApiOperation({ summary: 'Get all active banners for the tenant' })
  @ApiResponse({
    status: 200,
    description: 'Returns active banners only',
  })
  @ApiQuery({
    name: 'tenantId',
    required: false,
    description: 'Auto-scoped to current user tenant',
  })
  findActive(@Query('tenantId') tenantId: string) {
    return this.bannerService.findActive(tenantId);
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
  findOne(@Param('id') id: string, @Query('tenantId') tenantId: string) {
    return this.bannerService.findOne(id, tenantId);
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
    @Query('tenantId') tenantId: string,
  ) {
    return this.bannerService.update(id, updateBannerDto, tenantId);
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
  remove(@Param('id') id: string, @Query('tenantId') tenantId: string) {
    return this.bannerService.remove(id, tenantId);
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
  toggleActive(@Param('id') id: string, @Query('tenantId') tenantId: string) {
    return this.bannerService.toggleActive(id, tenantId);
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
    @Query('tenantId') tenantId: string,
  ) {
    return this.bannerService.reorder(id, dto.displayOrder, tenantId);
  }
}
