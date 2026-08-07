import { Controller, Get, Post, Body, Patch, Param, Delete, HttpCode, HttpStatus, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { TenantService } from './tenant.service';
import { CreateTenantDto, UpdateTenantDto } from './dto/create-tenant.dto';
import { TelegramService } from '../telegram/telegram.service';

@ApiTags('Tenants')
@Controller('tenants')
export class TenantController {
  constructor(
    private readonly tenantService: TenantService,
    private readonly telegramService: TelegramService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new tenant' })
  @ApiResponse({ status: 201, description: 'Tenant created successfully.' })
  create(@Body() createTenantDto: CreateTenantDto) {
    return this.tenantService.create(createTenantDto);
  }

  @Get()
  @ApiOperation({ summary: 'Retrieve all tenants' })
  findAll() {
    return this.tenantService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Retrieve a single tenant by ID' })
  findOne(@Param('id') id: string) {
    return this.tenantService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an existing tenant' })
  update(@Param('id') id: string, @Body() updateTenantDto: UpdateTenantDto) {
    return this.tenantService.update(id, updateTenantDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a tenant' })
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.tenantService.remove(id);
  }

  @Post(':id/validate-init')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Validate Telegram Mini App initData signature' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        initData: { type: 'string', description: 'Raw query string from window.Telegram.WebApp.initData' },
      },
      required: ['initData'],
    },
  })
  @ApiResponse({ status: 200, description: 'Validation result (boolean).' })
  async validateInitData(
    @Param('id') id: string,
    @Body('initData') initData: string,
  ) {
    if (!initData) {
      throw new BadRequestException('initData is required');
    }

    const tenant = await this.tenantService.findOne(id);
    const isValid = this.telegramService.validateInitData(initData, tenant.botToken);

    return {
      isValid,
      tenantId: tenant._id,
      name: tenant.name,
    };
  }
}
