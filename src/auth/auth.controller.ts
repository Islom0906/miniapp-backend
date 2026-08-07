import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
  UsePipes,
  ValidationPipe,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/registerDto';
import { LoginDto } from './dto/login.dto';
import { ApiBearerAuth, ApiCreatedResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { TokenDto } from './dto/token.dto';
import { Auth } from './decorators/auth.decorator';
import { UpdateUserDto } from './dto/updateUser.dto';
import { ChangePasswordDto } from './dto/changePassword.dto';
import { GetUsersQueryDto } from './dto/getUsersQuery.dto';
import { Roles } from './decorators/roles.decorator';
import { RolesGuard } from './guards/roles.guard';

@ApiBearerAuth()
@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @UsePipes(new ValidationPipe())
  @HttpCode(201)
  @Post('register')
  @UseGuards(RolesGuard)
  @Roles('SUPER_ADMIN')
  @Auth()
  @ApiOperation({ summary: 'Register api (faqat SUPER_ADMIN)' })
  @ApiCreatedResponse({
    description: "Registerdan o'tish",
    type: RegisterDto,
  })
  async register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @UsePipes(new ValidationPipe())
  @HttpCode(200)
  @Post('login')
  @ApiOperation({ summary: 'Login api' })
  @ApiCreatedResponse({
    description: 'Login',
    type: LoginDto,
  })
  async login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @UsePipes(new ValidationPipe())
  @HttpCode(200)
  @Post('access')
  @ApiOperation({ summary: 'Get New Token' })
  @ApiCreatedResponse({
    description: 'Get New Token',
    type: TokenDto,
  })
  async getNewToken(@Body() dto: TokenDto) {
    return this.authService.getNewToken(dto);
  }

  @HttpCode(200)
  @Get('users')
  @Auth()
  @ApiOperation({ summary: 'Barcha userlarni olish (SUPER_ADMIN dan tashqari)' })
  async getAllUsers(@Query() query: GetUsersQueryDto) {
    return this.authService.getAllUsers(query);
  }

  @HttpCode(200)
  @Get('user/:id')
  @Auth()
  @ApiOperation({ summary: "Bitta userni ID bo'yicha olish" })
  async getUserById(@Param('id') id: string) {
    return this.authService.getUserById(id);
  }

  @UsePipes(new ValidationPipe())
  @HttpCode(200)
  @Patch('user/:id')
  @Auth()
  @ApiOperation({ summary: 'Userni tahrirlash' })
  @ApiCreatedResponse({
    description: 'User muvaffaqiyatli tahrirlandi',
    type: UpdateUserDto,
  })
  async updateUser(@Param('id') id: string, @Body() dto: UpdateUserDto) {
    return this.authService.updateUser(id, dto);
  }

  @UsePipes(new ValidationPipe())
  @HttpCode(200)
  @Patch('user/change-password/:id')
  @Auth()
  @ApiOperation({ summary: "User parolini o'zgartirish" })
  @ApiCreatedResponse({
    description: "Parol muvaffaqiyatli o'zgartirildi",
    type: ChangePasswordDto,
  })
  async changePassword(@Param('id') id: string, @Body() dto: ChangePasswordDto) {
    return this.authService.changePassword(id, dto);
  }
}