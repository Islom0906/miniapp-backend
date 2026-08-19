import { Controller, Get, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { CommentService } from './comment.service';
import { ToggleApprovalDto } from './dto/toggle-approval.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { TenantScopeGuard } from '../../auth/guards/tenant-scope.guard';
import { Roles } from '../../auth/decorators/roles.decorator';

@ApiTags('Comments - Tenant Admin')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard, TenantScopeGuard)
@Roles('TENANT_ADMIN')
@Controller('tenant-admin/comments')
export class CommentController {
  constructor(private readonly commentService: CommentService) {}

  @Get()
  @ApiOperation({ summary: 'Doʻkondagi barcha sharhlarni olish' })
  @ApiQuery({ name: 'tenantId', required: true })
  @ApiQuery({ name: 'productId', required: false })
  @ApiQuery({ name: 'isVerifiedBuyer', required: false, type: Boolean })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  async findAll(
    @Query('tenantId') tenantId: string,
    @Query('productId') productId?: string,
    @Query('isVerifiedBuyer') isVerifiedBuyer?: boolean,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.commentService.findAllByTenant(
      tenantId,
      page ? Number(page) : 1,
      limit ? Number(limit) : 10,
      productId,
      isVerifiedBuyer,
    );
  }

  @Patch(':id/approve')
  @ApiOperation({ summary: 'Sharhni tasdiqlash yoki yashirish' })
  @ApiQuery({ name: 'tenantId', required: true })
  async toggleApproval(
    @Param('id') id: string,
    @Query('tenantId') tenantId: string,
    @Body() dto: ToggleApprovalDto,
  ) {
    return this.commentService.toggleApproval(id, tenantId, dto.isApproved);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Sharhni butunlay oʻchirib yuborish' })
  @ApiQuery({ name: 'tenantId', required: true })
  async remove(@Param('id') id: string, @Query('tenantId') tenantId: string) {
    return this.commentService.remove(id, tenantId);
  }
}
