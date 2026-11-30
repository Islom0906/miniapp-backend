import { IsIn, IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';

export type SupportedLanguage = 'uz' | 'ru' | 'en';

export class LanguageQueryDto {
  @ApiPropertyOptional({
    description: 'Mijoz so\'ragan til kodi (uz, ru, en)',
    enum: ['uz', 'ru', 'en'],
    default: 'uz',
  })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => (typeof value === 'string' ? value.toLowerCase().trim() : value))
  @IsIn(['uz', 'ru', 'en'])
  lang?: SupportedLanguage = 'uz';
}
