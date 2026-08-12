import { Controller, Get, Query, Param, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { CategoryService } from './category.service';

@ApiTags('Categories - Storefront')
@Controller('v1/store/categories')
export class CategoryPublicController {
  constructor(private readonly categoryService: CategoryService) {}

  @Get()
  @ApiOperation({ summary: 'Retrieve all categories by Tenant ID (Storefront)' })
  @ApiQuery({ name: 'tenantId', required: true, description: 'Tenant ID' })
  async findAll(@Query('tenantId') tenantId: string) {
    if (!tenantId) {
      throw new BadRequestException('tenantId query parameter is required');
    }
    return this.categoryService.findAllByTenant(tenantId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Retrieve a category by ID (including its filters) (Storefront)' })
  async findOne(@Param('id') id: string) {
    return this.categoryService.findOne(id);
  }
}
