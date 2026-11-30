import { Controller, Post, Body, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { TranslateService } from './translate.service';
import { TranslateRequestDto, TranslateResponseDto } from './dto/translate.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';

@ApiTags('Tenant Admin - Translate')
@ApiBearerAuth()
@Controller('tenant-admin/translate')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('TENANT_ADMIN', 'SUPER_ADMIN')
export class TranslateController {
  constructor(private readonly translateService: TranslateService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Matnlarni o\'zbek tilidan rus va ingliz tillariga paketli (batch) avtomatik tarjima qilish',
  })
  @ApiResponse({
    status: 200,
    description: 'Muvaffaqiyatli tarjima natijasi (ru va en bloklarida)',
    type: TranslateResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Yaroqsiz so\'rov tanasi (texts obyekti majburiy)',
  })
  @ApiResponse({
    status: 401,
    description: 'Avtorizatsiyadan o\'tilmagan',
  })
  @ApiResponse({
    status: 503,
    description: 'Tarjima xizmati vaqtincha ishlamayapti',
  })
  async translate(@Body() dto: TranslateRequestDto): Promise<TranslateResponseDto> {
    return this.translateService.translateBatch(dto);
  }
}
