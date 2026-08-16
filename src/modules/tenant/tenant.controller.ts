import { Controller, Get, Post, Body, Param, HttpCode, HttpStatus, BadRequestException, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { TenantService } from './tenant.service';
import { TelegramService } from '../telegram/telegram.service';
import { JwtAuthGuard } from '../../auth/guards/jwt.guard';

@ApiTags('Tenants')
@Controller('tenants')
export class TenantController {
  constructor(
    private readonly tenantService: TenantService,
    private readonly telegramService: TelegramService,
  ) {}

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Retrieve a single tenant by ID' })
  findOne(@Param('id') id: string) {
    return this.tenantService.findOne(id);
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
