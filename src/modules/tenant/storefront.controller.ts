import { Controller, Get, Post, Patch, Body, Query, Param, BadRequestException, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery, ApiBearerAuth } from '@nestjs/swagger';
import { TenantService } from './tenant.service';
import { ProductService } from '../product/product.service';
import { OrderService } from '../order/order.service';
import { CreateOrderDto, CreateOrderFromBasketDto } from '../order/dto/create-order.dto';
import { ClientJwtAuthGuard } from '../../auth/guards/client-jwt.guard';
import { PartnerService } from '../partner/partner.service';

@ApiTags('Storefront - Init')
@Controller('v1/store')
export class StorefrontInitController {
  constructor(
    private readonly tenantService: TenantService,
    private readonly partnerService: PartnerService,
  ) {}

  @Get('init')
  @ApiOperation({ summary: 'Retrieve Mini App store config and schemas' })
  async init(@Query('tenantId') tenantId: string) {
    if (!tenantId) {
      throw new BadRequestException('tenantId query parameter is required');
    }

    const tenant = await this.tenantService.findOne(tenantId);
    if (tenant.subscriptionStatus !== 'ACTIVE') {
      throw new BadRequestException('Do\'kon faol emas yoki obuna muddati tugagan');
    }

    const partners = await this.partnerService.findAllByTenant(tenantId);

    return {
      tenant: {
        id: tenant._id,
        name: tenant.name,
        logo: tenant.logo || null,
        botUsername: tenant.botUsername,
        subscriptionStatus: tenant.subscriptionStatus,
        about: tenant.about || null,
        advantages: tenant.advantages || [],
        phone: tenant.phone || null,
        instagram: tenant.instagram || null,
        telegram: tenant.telegram || null,
        facebook: tenant.facebook || null,
        tiktok: tenant.tiktok || null,
        youtube: tenant.youtube || null,
        address: tenant.address || null,
        lat: tenant.lat || null,
        lng: tenant.lng || null,
        modes: tenant.modes || 'light',
        lightHex: tenant.lightHex || '#0071e3',
        darkHex: tenant.darkHex || '#0a84ff',
        navbars: tenant.navbars || 'liquid',
        cards: tenant.cards || 'classic',
        catalogs: tenant.catalogs || 'ribbon',
      },
      partners,
    };
  }
}

@ApiTags('Storefront - Orders')
@Controller('v1/store/orders')
export class StorefrontOrdersController {
  constructor(private readonly orderService: OrderService) {}

  @Post()
  @UseGuards(ClientJwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Place a new storefront order' })
  async placeOrder(@Req() req: any, @Body() dto: CreateOrderDto) {
    dto.clientId = req.user._id.toString();
    return this.orderService.create(dto);
  }

  @Post('checkout')
  @UseGuards(ClientJwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Place a new storefront order from client\'s basket' })
  async placeOrderFromBasket(@Req() req: any, @Body() dto: CreateOrderFromBasketDto) {
    const clientId = req.user._id.toString();
    const tenantId = req.user.tenantId.toString();
    return this.orderService.createFromBasket(clientId, tenantId, dto);
  }

  @Get()
  @UseGuards(ClientJwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Retrieve order history for the authenticated client' })
  @ApiQuery({ name: 'status', required: false, description: 'Filter by Order Status' })
  async findClientOrders(
    @Req() req: any,
    @Query('status') status?: string,
  ) {
    const clientId = req.user._id.toString();
    const tenantId = req.user.tenantId.toString();
    return this.orderService.findAllByClient(clientId, { tenantId, status });
  }

  @Patch(':id/cancel')
  @UseGuards(ClientJwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Cancel storefront order (Client)' })
  async cancelOrder(
    @Param('id') id: string,
    @Req() req: any,
  ) {
    const clientId = req.user._id.toString();
    return this.orderService.cancelOrder(id, clientId);
  }

  @Patch(':id/items/:productId/cancel')
  @UseGuards(ClientJwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Cancel a specific product item in an order (Client)' })
  async cancelOrderItem(
    @Param('id') id: string,
    @Param('productId') productId: string,
    @Req() req: any,
  ) {
    const clientId = req.user._id.toString();
    return this.orderService.cancelOrderItem(id, productId, clientId);
  }
}

@ApiTags('Storefront - Products')
@Controller('v1/store')
export class StorefrontPopularSearchesController {
  constructor(private readonly productService: ProductService) {}

  @Get('popular-searches')
  @ApiOperation({ summary: 'Retrieve popular search queries for the tenant (Storefront)' })
  async getPopularSearches(
    @Query('tenantId') tenantId: string,
    @Query('limit') limit?: string,
  ) {
    if (!tenantId) {
      throw new BadRequestException('tenantId query parameter is required');
    }
    return this.productService.getPopularSearches(tenantId, limit ? Number(limit) : 5);
  }
}
