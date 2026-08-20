import { Controller, Get, Post, Put, Delete, Body, Query, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { BasketService } from './basket.service';
import { AddToBasketDto, UpdateBasketItemDto } from './dto/basket.dto';
import { ClientJwtAuthGuard } from '../../auth/guards/client-jwt.guard';

@ApiTags('Storefront - Basket')
@Controller('v1/store/basket')
@UseGuards(ClientJwtAuthGuard)
@ApiBearerAuth()
export class BasketController {
  constructor(private readonly basketService: BasketService) {}

  @Get()
  @ApiOperation({ summary: 'Mijoz savatini ko\'rish' })
  async getBasket(@Req() req: any) {
    const clientId = req.user._id.toString();
    const tenantId = req.user.tenantId.toString();
    return this.basketService.getOrCreateBasket(clientId, tenantId);
  }

  @Post('add')
  @ApiOperation({ summary: 'Savatga mahsulot qo\'shish' })
  async addToBasket(@Req() req: any, @Body() dto: AddToBasketDto) {
    const clientId = req.user._id.toString();
    const tenantId = req.user.tenantId.toString();
    return this.basketService.addToBasket(clientId, tenantId, dto.productId, dto.variantId, dto.quantity || 1);
  }

  @Put('update')
  @ApiOperation({ summary: 'Savatdagi mahsulot miqdorini o\'zgartirish' })
  async updateItemQuantity(@Req() req: any, @Body() dto: UpdateBasketItemDto) {
    const clientId = req.user._id.toString();
    const tenantId = req.user.tenantId.toString();
    return this.basketService.updateItemQuantity(clientId, tenantId, dto.productId, dto.variantId, dto.quantity);
  }

  @Delete('remove')
  @ApiOperation({ summary: 'Savatdan mahsulotni o\'chirish' })
  async removeItem(
    @Req() req: any, 
    @Query('productId') productId: string,
    @Query('variantId') variantId?: string,
  ) {
    const clientId = req.user._id.toString();
    const tenantId = req.user.tenantId.toString();
    return this.basketService.removeItem(clientId, tenantId, productId, variantId);
  }

  @Delete('clear')
  @ApiOperation({ summary: 'Savatni tozalash' })
  async clearBasket(@Req() req: any) {
    const clientId = req.user._id.toString();
    await this.basketService.clearBasket(clientId);
    return { success: true, message: 'Savat tozalandi' };
  }
}
