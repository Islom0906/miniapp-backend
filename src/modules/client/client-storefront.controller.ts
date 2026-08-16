import { Controller, Get, Post, Patch, Body, Param, UseGuards, Req, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ClientService } from './client.service';
import { RegisterClientDto } from './dto/register-client.dto';
import { LoginClientDto } from './dto/login-client.dto';
import { UpdateClientProfileDto } from './dto/update-client-profile.dto';
import { ChangeClientPasswordDto } from './dto/change-password.dto';
import { ClientJwtAuthGuard } from '../../auth/guards/client-jwt.guard';
import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const CurrentClient = createParamDecorator(
  (data: string, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const client = request.user;
    return data ? client?.[data] : client;
  },
);

@Controller('v1/store')
export class ClientStorefrontController {
  constructor(private readonly clientService: ClientService) {}

  @Post('auth/register')
  @ApiTags('Storefront - Auth')
  @ApiOperation({ summary: 'Register a new client' })
  async register(@Body() dto: RegisterClientDto) {
    return this.clientService.register(dto);
  }

  @Post('auth/login')
  @ApiTags('Storefront - Auth')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login client' })
  async login(@Body() dto: LoginClientDto) {
    return this.clientService.login(dto);
  }

  @ApiBearerAuth()
  @UseGuards(ClientJwtAuthGuard)
  @Get('profile')
  @ApiTags('Storefront - Profile')
  @ApiOperation({ summary: 'Get current client profile' })
  async getProfile(@CurrentClient('_id') clientId: string) {
    return this.clientService.getProfile(clientId.toString());
  }

  @ApiBearerAuth()
  @UseGuards(ClientJwtAuthGuard)
  @Patch('profile/update')
  @ApiTags('Storefront - Profile')
  @ApiOperation({ summary: 'Update client profile' })
  async updateProfile(
    @CurrentClient('_id') clientId: string,
    @Body() dto: UpdateClientProfileDto,
  ) {
    return this.clientService.updateProfile(clientId.toString(), dto);
  }

  @ApiBearerAuth()
  @UseGuards(ClientJwtAuthGuard)
  @Patch('profile/change-password')
  @ApiTags('Storefront - Profile')
  @ApiOperation({ summary: 'Change client password' })
  @HttpCode(HttpStatus.OK)
  async changePassword(
    @CurrentClient('_id') clientId: string,
    @Body() dto: ChangeClientPasswordDto,
  ) {
    await this.clientService.changePassword(clientId.toString(), dto);
    return { success: true, message: 'Parol muvaffaqiyatli o\'zgartirildi' };
  }

  @ApiBearerAuth()
  @UseGuards(ClientJwtAuthGuard)
  @Get('favorites')
  @ApiTags('Storefront - Favorites')
  @ApiOperation({ summary: 'Get client favorite products list' })
  async getFavorites(@CurrentClient('_id') clientId: string) {
    return this.clientService.getFavorites(clientId.toString());
  }

  @ApiBearerAuth()
  @UseGuards(ClientJwtAuthGuard)
  @Post('favorites/:productId')
  @ApiTags('Storefront - Favorites')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Toggle favorite status of a product' })
  async toggleFavorite(
    @CurrentClient('_id') clientId: string,
    @Param('productId') productId: string,
  ) {
    return this.clientService.toggleFavorite(clientId.toString(), productId);
  }
}
