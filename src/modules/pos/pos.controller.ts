import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
  BadRequestException,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guards/jwt.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { TenantScopeGuard } from '../../auth/guards/tenant-scope.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { PosService } from './pos.service';
import { CreateRegisterDto, UpdateRegisterDto } from './dto/create-register.dto';
import { OpenShiftDto } from './dto/open-shift.dto';
import { CloseShiftDto } from './dto/close-shift.dto';
import { CreatePosSaleDto } from './dto/create-pos-sale.dto';
import { UpdatePosSettingsDto } from './dto/update-pos-settings.dto';
import { CreateCashierDto, UpdateCashierDto } from './dto/create-cashier.dto';
import { CreatePosRefundDto } from './dto/create-refund.dto';

@ApiTags('Tenant Admin POS')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard, TenantScopeGuard)
@Roles('TENANT_ADMIN', 'CASHIER')
@Controller('tenant-admin/pos')
export class PosController {
  constructor(private readonly posService: PosService) {}

  private getTenantId(req: any, queryOrBodyTenantId?: string): string {
    const tId = req.user?.tenantId?.toString() || queryOrBodyTenantId;
    if (!tId) {
      throw new BadRequestException("Do'kon (tenantId) aniqlanmadi");
    }
    return tId;
  }

  private getUserId(req: any): string {
    return req.user?._id?.toString() || req.user?.id?.toString();
  }

  // ==========================================
  // 1. POS REGISTERS (Kassa Nuqtalari)
  // ==========================================

  @Get('registers')
  @ApiOperation({ summary: "Kassa apparatlari ro'yxatini olish" })
  async getRegisters(@Req() req: any, @Query('tenantId') queryTenantId?: string) {
    const tenantId = this.getTenantId(req, queryTenantId);
    return this.posService.getRegisters(tenantId);
  }

  @Post('registers')
  @Roles('TENANT_ADMIN')
  @ApiOperation({ summary: "Yangi kassa apparati qo'shish" })
  async createRegister(
    @Req() req: any,
    @Body() dto: CreateRegisterDto,
    @Query('tenantId') queryTenantId?: string,
  ) {
    const tenantId = this.getTenantId(req, queryTenantId);
    return this.posService.createRegister(tenantId, dto);
  }

  @Put('registers/:id')
  @Roles('TENANT_ADMIN')
  @ApiOperation({ summary: "Kassa apparatini tahrirlash" })
  async updateRegister(
    @Req() req: any,
    @Param('id') id: string,
    @Body() dto: UpdateRegisterDto,
    @Query('tenantId') queryTenantId?: string,
  ) {
    const tenantId = this.getTenantId(req, queryTenantId);
    return this.posService.updateRegister(tenantId, id, dto);
  }

  // ==========================================
  // 2. POS SHIFTS (Kassa Smenalari)
  // ==========================================

  @Post('shifts/open')
  @ApiOperation({ summary: 'Kassa smenasini ochish' })
  async openShift(
    @Req() req: any,
    @Body() dto: OpenShiftDto,
    @Query('tenantId') queryTenantId?: string,
  ) {
    const tenantId = this.getTenantId(req, queryTenantId);
    const cashierId = this.getUserId(req);
    return this.posService.openShift(tenantId, cashierId, dto);
  }

  @Get('shifts/current')
  @ApiOperation({ summary: "Tanlangan kassa bo'yicha joriy faol smenani (X-hisobot) olish" })
  @ApiQuery({ name: 'registerId', required: true })
  async getCurrentShift(
    @Req() req: any,
    @Query('registerId') registerId: string,
    @Query('tenantId') queryTenantId?: string,
  ) {
    const tenantId = this.getTenantId(req, queryTenantId);
    if (!registerId) {
      throw new BadRequestException('registerId talab qilinadi');
    }
    return this.posService.getCurrentShift(tenantId, registerId);
  }

  @Post('shifts/close')
  @ApiOperation({ summary: 'Kassa smenasini yopish (Z-hisobot)' })
  async closeShift(
    @Req() req: any,
    @Body() dto: CloseShiftDto,
    @Query('tenantId') queryTenantId?: string,
  ) {
    const tenantId = this.getTenantId(req, queryTenantId);
    const cashierId = this.getUserId(req);
    return this.posService.closeShift(tenantId, cashierId, dto);
  }

  @Get('shifts')
  @ApiOperation({ summary: "Smenalar tarixi (Z-hisobotlar ro'yxati)" })
  @ApiQuery({ name: 'registerId', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @ApiQuery({ name: 'page', required: false })
  async getShifts(
    @Req() req: any,
    @Query('registerId') registerId?: string,
    @Query('limit') limit?: number,
    @Query('page') page?: number,
    @Query('tenantId') queryTenantId?: string,
  ) {
    const tenantId = this.getTenantId(req, queryTenantId);
    return this.posService.getShifts(
      tenantId,
      registerId,
      limit ? Number(limit) : 20,
      page ? Number(page) : 1,
    );
  }

  // ==========================================
  // 3. BARCODE SCAN & SEARCH (Tezkor Qidiruv)
  // ==========================================

  @Get('products/scan')
  @ApiOperation({ summary: "Shtrix-kod yoki SKU bo'yicha tovar skaneri" })
  @ApiQuery({ name: 'barcode', required: true })
  async scanProduct(
    @Req() req: any,
    @Query('barcode') barcode: string,
    @Query('tenantId') queryTenantId?: string,
  ) {
    const tenantId = this.getTenantId(req, queryTenantId);
    if (!barcode) {
      throw new BadRequestException('barcode talab qilinadi');
    }
    return this.posService.scanProduct(tenantId, barcode);
  }

  @Get('products/search')
  @ApiOperation({ summary: "Nomi, SKU yoki shtrix-kod bo'yicha tovarlarni tezkor qidirish" })
  @ApiQuery({ name: 'q', required: true })
  async searchProducts(
    @Req() req: any,
    @Query('q') q: string,
    @Query('tenantId') queryTenantId?: string,
  ) {
    const tenantId = this.getTenantId(req, queryTenantId);
    return this.posService.searchProducts(tenantId, q || '');
  }

  // ==========================================
  // 4. POS SALES CHECKOUT (Savdo va Chek)
  // ==========================================

  @Post('sales')
  @ApiOperation({ summary: "POS chekini yaratish va to'lovni qabul qilish" })
  async createPosSale(
    @Req() req: any,
    @Body() dto: CreatePosSaleDto,
    @Query('tenantId') queryTenantId?: string,
  ) {
    const tenantId = this.getTenantId(req, queryTenantId);
    const cashierId = this.getUserId(req);
    return this.posService.createPosSale(tenantId, cashierId, dto);
  }

  // ==========================================
  // 5. POS SETTINGS (Do'kon Kassa Sozlamalari)
  // ==========================================

  @Get('settings')
  @ApiOperation({ summary: "Do'kon POS sozlamalarini olish" })
  async getSettings(@Req() req: any, @Query('tenantId') queryTenantId?: string) {
    const tenantId = this.getTenantId(req, queryTenantId);
    return this.posService.getPosSettings(tenantId);
  }

  @Put('settings')
  @Roles('TENANT_ADMIN')
  @ApiOperation({ summary: "Do'kon POS sozlamalarini yangilash" })
  async updateSettings(
    @Req() req: any,
    @Body() dto: UpdatePosSettingsDto,
    @Query('tenantId') queryTenantId?: string,
  ) {
    const tenantId = this.getTenantId(req, queryTenantId);
    return this.posService.updatePosSettings(tenantId, dto);
  }

  // ==========================================
  // 6. CASHIERS CRUD (Kassir Xodimlar)
  // ==========================================

  @Get('cashiers')
  @Roles('TENANT_ADMIN')
  @ApiOperation({ summary: "Kassirlar ro'yxatini olish" })
  async getCashiers(@Req() req: any, @Query('tenantId') queryTenantId?: string) {
    const tenantId = this.getTenantId(req, queryTenantId);
    return this.posService.getCashiers(tenantId);
  }

  @Post('cashiers')
  @Roles('TENANT_ADMIN')
  @ApiOperation({ summary: 'Yangi kassir qo\'shish' })
  async createCashier(
    @Req() req: any,
    @Body() dto: CreateCashierDto,
    @Query('tenantId') queryTenantId?: string,
  ) {
    const tenantId = this.getTenantId(req, queryTenantId);
    return this.posService.createCashier(tenantId, dto);
  }

  @Put('cashiers/:id')
  @Roles('TENANT_ADMIN')
  @ApiOperation({ summary: 'Kassir ma\'lumotlarini tahrirlash' })
  async updateCashier(
    @Req() req: any,
    @Param('id') id: string,
    @Body() dto: UpdateCashierDto,
    @Query('tenantId') queryTenantId?: string,
  ) {
    const tenantId = this.getTenantId(req, queryTenantId);
    return this.posService.updateCashier(tenantId, id, dto);
  }

  // ==========================================
  // 7. POS REFUNDS (Chek Qaytarish)
  // ==========================================

  @Post('refunds')
  @ApiOperation({ summary: 'POS chekini qaytarish (refund)' })
  async createRefund(
    @Req() req: any,
    @Body() dto: CreatePosRefundDto,
    @Query('tenantId') queryTenantId?: string,
  ) {
    const tenantId = this.getTenantId(req, queryTenantId);
    const cashierId = this.getUserId(req);
    return this.posService.createRefund(tenantId, cashierId, dto);
  }
}
