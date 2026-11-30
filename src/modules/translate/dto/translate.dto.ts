import { IsNotEmpty, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class TranslateRequestDto {
  @ApiProperty({
    description: 'Tarjima qilinadigan maydonlar (oddiy matnlar yoki matnlar massivi)',
    example: {
      title: 'Erkaklar sport poyabzali',
      text: 'Yugurish uchun qulay krossovka',
      options: ['Rang', "O'lcham"],
    },
  })
  @IsObject()
  @IsNotEmpty()
  texts: Record<string, string | string[]>;
}

export class TranslateResponseDto {
  @ApiProperty({
    description: 'Rus tilidagi tarjimalar to\'plami',
    example: {
      title: 'Мужская спортивная обувь',
      text: 'Удобные кроссовки для бега',
      options: ['Цвет', 'Размер'],
    },
  })
  ru: Record<string, string | string[]>;

  @ApiProperty({
    description: 'Ingliz tilidagi tarjimalar to\'plami',
    example: {
      title: "Men's sports shoes",
      text: 'Comfortable sneakers for running',
      options: ['Color', 'Size'],
    },
  })
  en: Record<string, string | string[]>;
}
