import { IsString, IsNotEmpty, IsOptional, IsNumber, IsEmail, IsMongoId, IsArray, ValidateNested, IsIn } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class AdvantageDto {
  @ApiProperty({ description: 'ID of the uploaded icon file', example: '60d0fe4f5311236168a109cc', required: false })
  @IsMongoId()
  @IsOptional()
  icon?: string;

  @ApiProperty({ description: 'Advantage title', example: 'Fast Delivery' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ description: 'Advantage text description', example: 'We deliver within 2 hours' })
  @IsString()
  @IsNotEmpty()
  text: string;
}

export class CreateTenantDto {
  @ApiProperty({ description: 'The business/store name', example: 'Malika Flowers' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'The ID of the owner user', example: '60d5ecb86217a123456789ab' })
  @IsMongoId()
  @IsNotEmpty()
  ownerId: string;

  @ApiProperty({ description: 'The name of the store owner', example: 'John Doe' })
  @IsString()
  @IsNotEmpty()
  ownerName: string;

  @ApiProperty({ description: 'Telegram Bot Token provided by BotFather', example: '123456789:ABCdefGhIJKlmNoPQRsTUVwxyZ' })
  @IsString()
  @IsNotEmpty()
  botToken: string;

  @IsString()
  @IsOptional()
  botUsername?: string;

  @ApiProperty({ description: 'Telegram Chat ID of the store owner for order notifications', example: 987654321, required: false })
  @IsNumber()
  @IsOptional()
  ownerChatId?: number;

  @ApiProperty({ description: 'ID of the uploaded logo file', example: '60d0fe4f5311236168a109cc', required: false })
  @IsMongoId()
  @IsOptional()
  logo?: string;

  @ApiProperty({ description: 'Store address', example: 'Tashkent, Chilonzor 1-kvartal', required: false })
  @IsString()
  @IsOptional()
  address?: string;

  @ApiProperty({ description: 'Latitude coordinate of the store', example: 41.2995, required: false })
  @IsNumber()
  @IsOptional()
  lat?: number;

  @ApiProperty({ description: 'Longitude coordinate of the store', example: 69.2401, required: false })
  @IsNumber()
  @IsOptional()
  lng?: number;

  @ApiProperty({ description: 'Store currency (USD or UZS)', example: 'UZS', required: false, enum: ['USD', 'UZS'] })
  @IsString()
  @IsOptional()
  currency?: 'USD' | 'UZS';

  @ApiProperty({ description: 'Sales channel mode', example: 'hybrid', required: false, enum: ['pos_only', 'online_only', 'hybrid'] })
  @IsString()
  @IsOptional()
  @IsIn(['pos_only', 'online_only', 'hybrid'])
  salesChannelMode?: 'pos_only' | 'online_only' | 'hybrid';

  @ApiProperty({ description: 'Theme modes', example: 'light', required: false })
  @IsString()
  @IsOptional()
  modes?: string;

  @ApiProperty({ description: 'Theme light primary hex color', example: '#0071e3', required: false })
  @IsString()
  @IsOptional()
  lightHex?: string;

  @ApiProperty({ description: 'Theme dark primary hex color', example: '#0a84ff', required: false })
  @IsString()
  @IsOptional()
  darkHex?: string;

  @ApiProperty({ description: 'Theme navigation bar style', example: 'liquid', required: false })
  @IsString()
  @IsOptional()
  navbars?: string;

  @ApiProperty({ description: 'Theme product card style', example: 'classic', required: false })
  @IsString()
  @IsOptional()
  cards?: string;

  @ApiProperty({ description: 'Theme catalog layout style', example: 'ribbon', required: false })
  @IsString()
  @IsOptional()
  catalogs?: string;
}

export class CreateTenantWithAdminDto {
  @IsString()
  @IsNotEmpty()
  storeName: string;

  @IsString()
  @IsNotEmpty()
  ownerName: string;

  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsOptional()
  username?: string;

  @IsString()
  @IsNotEmpty()
  password?: string;

  @IsString()
  @IsOptional()
  salesChannelMode?: 'pos_only' | 'online_only' | 'hybrid';

  @IsString()
  @IsOptional()
  botToken?: string;

  @IsString()
  @IsOptional()
  botUsername?: string;

  @IsNumber()
  @IsOptional()
  ownerChatId?: number;

  @IsString()
  @IsOptional()
  phone?: string;

  @IsString()
  @IsOptional()
  address?: string;

  @IsNumber()
  @IsOptional()
  lat?: number;

  @IsNumber()
  @IsOptional()
  lng?: number;

  @IsString()
  @IsOptional()
  currency?: 'USD' | 'UZS';

  @IsString()
  @IsOptional()
  modes?: string;

  @IsString()
  @IsOptional()
  lightHex?: string;

  @IsString()
  @IsOptional()
  darkHex?: string;

  @IsString()
  @IsOptional()
  navbars?: string;

  @IsString()
  @IsOptional()
  cards?: string;

  @IsString()
  @IsOptional()
  catalogs?: string;
}

export class UpdateTenantDto {
  @ApiProperty({ description: 'The business/store name', example: 'Malika Flowers', required: false })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({ description: 'ID of the uploaded logo file', example: '60d0fe4f5311236168a109cc', required: false })
  @IsMongoId()
  @IsOptional()
  logo?: string;

  @ApiProperty({ description: 'The name of the store owner', example: 'John Doe', required: false })
  @IsString()
  @IsOptional()
  ownerName?: string;

  @ApiProperty({ description: 'Telegram Bot Token', example: '123456789:ABCdefGhIJKlmNoPQRsTUVwxyZ', required: false })
  @IsString()
  @IsOptional()
  botToken?: string;

  @IsString()
  @IsOptional()
  botUsername?: string;

  @ApiProperty({ description: 'Telegram Chat ID of the store owner', example: 987654321, required: false })
  @IsNumber()
  @IsOptional()
  ownerChatId?: number;

  @ApiProperty({ description: 'Connected Telegram Group Chat ID', example: -1001234567890, required: false })
  @IsNumber()
  @IsOptional()
  telegramGroupId?: number;

  @ApiProperty({ description: 'Connected Telegram Group Title', example: 'Do\'kon Guruhi', required: false })
  @IsString()
  @IsOptional()
  telegramGroupTitle?: string;

  @ApiProperty({ description: 'Subscription status', example: 'ACTIVE', required: false })
  @IsString()
  @IsOptional()
  subscriptionStatus?: 'ACTIVE' | 'PAUSED' | 'EXPIRED';

  @ApiProperty({ description: 'Sales channel mode', example: 'hybrid', required: false, enum: ['pos_only', 'online_only', 'hybrid'] })
  @IsString()
  @IsOptional()
  @IsIn(['pos_only', 'online_only', 'hybrid'])
  salesChannelMode?: 'pos_only' | 'online_only' | 'hybrid';

  @ApiProperty({ description: 'About the store', example: 'We sell the best flowers in Tashkent', required: false })
  @IsString()
  @IsOptional()
  about?: string;

  @ApiProperty({ type: [AdvantageDto], description: 'Advantages of the store', required: false })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AdvantageDto)
  @IsOptional()
  advantages?: AdvantageDto[];

  @ApiProperty({ description: 'Store contact phone number', example: '+998901234567', required: false })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiProperty({ description: 'Store Instagram profile link or username', example: 'https://instagram.com/malikaflowers', required: false })
  @IsString()
  @IsOptional()
  instagram?: string;

  @ApiProperty({ description: 'Store Telegram profile link or username', example: 'https://t.me/malikaflowers', required: false })
  @IsString()
  @IsOptional()
  telegram?: string;

  @ApiProperty({ description: 'Store Facebook profile link', example: 'https://facebook.com/malikaflowers', required: false })
  @IsString()
  @IsOptional()
  facebook?: string;

  @ApiProperty({ description: 'Store TikTok profile link', example: 'https://tiktok.com/@malikaflowers', required: false })
  @IsString()
  @IsOptional()
  tiktok?: string;

  @ApiProperty({ description: 'Store YouTube channel link', example: 'https://youtube.com/c/malikaflowers', required: false })
  @IsString()
  @IsOptional()
  youtube?: string;

  @ApiProperty({ description: 'Store address', example: 'Tashkent, Chilonzor 1-kvartal', required: false })
  @IsString()
  @IsOptional()
  address?: string;

  @ApiProperty({ description: 'Latitude coordinate of the store', example: 41.2995, required: false })
  @IsNumber()
  @IsOptional()
  lat?: number;

  @ApiProperty({ description: 'Longitude coordinate of the store', example: 69.2401, required: false })
  @IsNumber()
  @IsOptional()
  lng?: number;

  @ApiProperty({ description: 'Store currency (USD or UZS)', example: 'UZS', required: false, enum: ['USD', 'UZS'] })
  @IsString()
  @IsOptional()
  currency?: 'USD' | 'UZS';

  @ApiProperty({ description: 'Theme modes', example: 'light', required: false })
  @IsString()
  @IsOptional()
  modes?: string;

  @ApiProperty({ description: 'Theme light primary hex color', example: '#0071e3', required: false })
  @IsString()
  @IsOptional()
  lightHex?: string;

  @ApiProperty({ description: 'Theme dark primary hex color', example: '#0a84ff', required: false })
  @IsString()
  @IsOptional()
  darkHex?: string;

  @ApiProperty({ description: 'Theme navigation bar style', example: 'liquid', required: false })
  @IsString()
  @IsOptional()
  navbars?: string;

  @ApiProperty({ description: 'Theme product card style', example: 'classic', required: false })
  @IsString()
  @IsOptional()
  cards?: string;

  @ApiProperty({ description: 'Theme catalog layout style', example: 'ribbon', required: false })
  @IsString()
  @IsOptional()
  catalogs?: string;
}

export class UpdateTenantWithAdminDto {
  @IsString()
  @IsOptional()
  storeName?: string;

  @IsString()
  @IsOptional()
  ownerName?: string;

  @IsEmail()
  @IsOptional()
  email?: string;

  @IsString()
  @IsOptional()
  username?: string;

  @IsString()
  @IsOptional()
  password?: string;

  @ApiProperty({ description: 'Sales channel mode', example: 'hybrid', required: false, enum: ['pos_only', 'online_only', 'hybrid'] })
  @IsString()
  @IsOptional()
  @IsIn(['pos_only', 'online_only', 'hybrid'])
  salesChannelMode?: 'pos_only' | 'online_only' | 'hybrid';

  @IsString()
  @IsOptional()
  botToken?: string;

  @IsString()
  @IsOptional()
  botUsername?: string;

  @IsNumber()
  @IsOptional()
  ownerChatId?: number;

  @IsString()
  @IsOptional()
  phone?: string;

  @IsString()
  @IsOptional()
  address?: string;

  @IsNumber()
  @IsOptional()
  lat?: number;

  @IsNumber()
  @IsOptional()
  lng?: number;

  @IsString()
  @IsOptional()
  currency?: 'USD' | 'UZS';

  @IsString()
  @IsOptional()
  modes?: string;

  @IsString()
  @IsOptional()
  lightHex?: string;

  @IsString()
  @IsOptional()
  darkHex?: string;

  @IsString()
  @IsOptional()
  navbars?: string;

  @IsString()
  @IsOptional()
  cards?: string;

  @IsString()
  @IsOptional()
  catalogs?: string;
}

export class CreateCurrencyRateDto {
  @ApiProperty({ description: 'The exchange rate (USD to UZS)', example: 12800 })
  @IsNumber()
  @IsNotEmpty()
  rate: number;

  @IsString()
  @IsOptional()
  tenantId?: string;
}

