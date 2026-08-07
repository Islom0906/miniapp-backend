import { Controller, Get, Post, Patch, Body, Param, UseGuards, Req, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ClientService } from './client.service';
import { RegisterClientDto } from './dto/register-client.dto';
import { LoginClientDto } from './dto/login-client.dto';
import { UpdateClientProfileDto } from './dto/update-client-profile.dto';
import { ClientJwtAuthGuard } from '../../auth/guards/client-jwt.guard';
import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const CurrentClient = createParamDecorator(
  (data: string, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const client = request.user;
    return data ? client?.[data] : client;
  },
);

@ApiTags('Client Storefront')
@Controller('api/v1/store')
export class ClientStorefrontController {
  constructor(private readonly clientService: ClientService) {}

  @Post('auth/register')
  @ApiOperation({ summary: 'Register a new client' })
  async register(@Body() dto: RegisterClientDto) {
    return this.clientService.register(dto);
  }

  @Post('auth/login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login client' })
  async login(@Body() dto: LoginClientDto) {
    return this.clientService.login(dto);
  }

  @ApiBearerAuth()
  @UseGuards(ClientJwtAuthGuard)
  @Get('profile')
  @ApiOperation({ summary: 'Get current client profile' })
  async getProfile(@CurrentClient('_id') clientId: string) {
    return this.clientService.getProfile(clientId.toString());
  }

  @ApiBearerAuth()
  @UseGuards(ClientJwtAuthGuard)
  @Patch('profile/update')
  @ApiOperation({ summary: 'Update client profile' })
  async updateProfile(
    @CurrentClient('_id') clientId: string,
    @Body() dto: UpdateClientProfileDto,
  ) {
    return this.clientService.updateProfile(clientId.toString(), dto);
  }

  @ApiBearerAuth()
  @UseGuards(ClientJwtAuthGuard)
  @Get('favorites')
  @ApiOperation({ summary: 'Get client favorite products list' })
  async getFavorites(@CurrentClient('_id') clientId: string) {
    return this.clientService.getFavorites(clientId.toString());
  }

  @ApiBearerAuth()
  @UseGuards(ClientJwtAuthGuard)
  @Post('favorites/:productId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Toggle favorite status of a product' })
  async toggleFavorite(
    @CurrentClient('_id') clientId: string,
    @Param('productId') productId: string,
  ) {
    return this.clientService.toggleFavorite(clientId.toString(), productId);
  }
}
