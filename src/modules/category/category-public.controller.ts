import { Controller, Get, Query, Param, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { CategoryService } from './category.service';

@ApiTags('Storefront - Categories')
@Controller('v1/store/categories')
export class CategoryPublicController {
  constructor(private readonly categoryService: CategoryService) {}

  @Get()
  @ApiOperation({ summary: 'Retrieve all categories by Tenant ID (Storefront)' })
  @ApiQuery({ name: 'tenantId', required: true, description: 'Tenant ID' })
  @ApiQuery({ name: 'includeProductCount', required: false, type: Boolean, description: 'Include product count in each category' })
  async findAll(
    @Query('tenantId') tenantId: string,
    @Query('includeProductCount') includeProductCount?: string,
  ) {
    if (!tenantId) {
      throw new BadRequestException('tenantId query parameter is required');
    }
    const withCount = includeProductCount === 'true';
    return this.categoryService.findAllByTenant(tenantId, withCount);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Retrieve a category by ID (including its filters) (Storefront)' })
  async findOne(@Param('id') id: string) {
    return this.categoryService.findOne(id);
  }
}
