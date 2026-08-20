import { Controller, Get, Post, Patch, Body, Param, UseGuards, HttpCode, HttpStatus, ExecutionContext, createParamDecorator } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ClientService } from './client.service';
import { RegisterClientDto } from './dto/register-client.dto';
import { LoginClientDto } from './dto/login-client.dto';
import { UpdateClientProfileDto } from './dto/update-client-profile.dto';
import { ChangeClientPasswordDto } from './dto/change-password.dto';
import { ForgotPasswordDto, ResetPasswordDto } from './dto/reset-password.dto';
import { ClientJwtAuthGuard } from '../../auth/guards/client-jwt.guard';

export const CurrentClient = createParamDecorator(
  (data: string, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const client = request.user;
    return data ? client?.[data] : client;
  },
);

@ApiTags('Storefront - Auth')
@Controller('v1/store/auth')
export class ClientAuthStorefrontController {
  constructor(private readonly clientService: ClientService) {}

  @Post('register')
  @ApiOperation({ summary: 'Register a new client' })
  async register(@Body() dto: RegisterClientDto) {
    return this.clientService.register(dto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login client' })
  async login(@Body() dto: LoginClientDto) {
    return this.clientService.login(dto);
  }

  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Send verification code to Telegram bot for password reset' })
  async forgotPassword(@Body() dto: ForgotPasswordDto) {
    await this.clientService.forgotPassword(dto);
    return { success: true, message: 'Tasdiqlash kodi Telegram botga yuborildi' };
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reset client password using verification code' })
  async resetPassword(@Body() dto: ResetPasswordDto) {
    await this.clientService.resetPassword(dto);
    return { success: true, message: 'Parol muvaffaqiyatli o\'zgartirildi' };
  }
}

@ApiTags('Storefront - Profile')
@Controller('v1/store/profile')
@ApiBearerAuth()
@UseGuards(ClientJwtAuthGuard)
export class ClientProfileStorefrontController {
  constructor(private readonly clientService: ClientService) {}

  @Get()
  @ApiOperation({ summary: 'Get current client profile' })
  async getProfile(@CurrentClient('_id') clientId: string) {
    return this.clientService.getProfile(clientId.toString());
  }

  @Patch('update')
  @ApiOperation({ summary: 'Update client profile' })
  async updateProfile(
    @CurrentClient('_id') clientId: string,
    @Body() dto: UpdateClientProfileDto,
  ) {
    return this.clientService.updateProfile(clientId.toString(), dto);
  }

  @Patch('change-password')
  @ApiOperation({ summary: 'Change client password' })
  @HttpCode(HttpStatus.OK)
  async changePassword(
    @CurrentClient('_id') clientId: string,
    @Body() dto: ChangeClientPasswordDto,
  ) {
    await this.clientService.changePassword(clientId.toString(), dto);
    return { success: true, message: 'Parol muvaffaqiyatli o\'zgartirildi' };
  }
}

@ApiTags('Storefront - Favorites')
@Controller('v1/store/favorites')
@ApiBearerAuth()
@UseGuards(ClientJwtAuthGuard)
export class ClientFavoritesStorefrontController {
  constructor(private readonly clientService: ClientService) {}

  @Get()
  @ApiOperation({ summary: 'Get client favorite products list' })
  async getFavorites(@CurrentClient('_id') clientId: string) {
    return this.clientService.getFavorites(clientId.toString());
  }

  @Post(':productId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Toggle favorite status of a product' })
  async toggleFavorite(
    @CurrentClient('_id') clientId: string,
    @Param('productId') productId: string,
  ) {
    return this.clientService.toggleFavorite(clientId.toString(), productId);
  }
}
