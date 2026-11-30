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
  @ApiQuery({ name: 'lang', required: false, enum: ['uz', 'ru', 'en'], description: 'Optional language code (default: uz)' })
  async findAll(
    @Query('tenantId') tenantId: string,
    @Query('includeProductCount') includeProductCount?: string,
    @Query('lang') lang?: string,
  ) {
    if (!tenantId) {
      throw new BadRequestException('tenantId query parameter is required');
    }
    const withCount = includeProductCount === 'true';
    return this.categoryService.findAllByTenant(tenantId, withCount, lang);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Retrieve a category by ID (including its filters) (Storefront)' })
  @ApiQuery({ name: 'lang', required: false, enum: ['uz', 'ru', 'en'], description: 'Optional language code (default: uz)' })
  async findOne(@Param('id') id: string, @Query('lang') lang?: string) {
    return this.categoryService.findOne(id, lang);
  }
}
