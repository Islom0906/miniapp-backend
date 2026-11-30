import { Injectable, Logger, HttpException, HttpStatus } from '@nestjs/common';
import { translate } from 'google-translate-api-x';
import { TranslateRequestDto, TranslateResponseDto } from './dto/translate.dto';
import * as dns from 'dns';

// Ensure IPv4 is prioritized to avoid IPv6 unreachable/timeout issues
try {
  dns.setDefaultResultOrder('ipv4first');
} catch (e) {
  // Ignore if already configured
}

@Injectable()
export class TranslateService {
  private readonly logger = new Logger(TranslateService.name);

  /**
   * Berilgan matnlar to'plamini (oddiy satrlar va massivlar) bitta paketli massivga
   * birlashtirib, rus va ingliz tillariga yagona so'rovlar orqali tezkor va xavfsiz tarjima qiladi.
   */
  async translateBatch(dto: TranslateRequestDto): Promise<TranslateResponseDto> {
    const { texts } = dto;
    if (!texts || typeof texts !== 'object') {
      return { ru: {}, en: {} };
    }

    // 1. Matnlarni bitta yassi massivga (flat array) yig'ish va xaritalash
    const flatStrings: string[] = [];
    const mapping: Record<string, number | number[]> = {};

    for (const [key, value] of Object.entries(texts)) {
      if (value === null || value === undefined) {
        continue;
      }

      if (typeof value === 'string') {
        const trimmed = value.trim();
        if (trimmed !== '') {
          mapping[key] = flatStrings.length;
          flatStrings.push(trimmed);
        }
      } else if (Array.isArray(value)) {
        const indices: number[] = [];
        for (const item of value) {
          if (typeof item === 'string' && item.trim() !== '') {
            indices.push(flatStrings.length);
            flatStrings.push(item.trim());
          }
        }
        mapping[key] = indices;
      }
    }

    // Agar tarjima qilinadigan birorta ham matn bo'lmasa, darhol qaytarish
    if (flatStrings.length === 0) {
      return { ru: {}, en: {} };
    }

    try {
      // 2. Google Translate ga bitta so'rov orqali butun massivni uzatish (1 ta RU, 1 ta EN)
      const translateWithRetry = async (targetLang: 'ru' | 'en') => {
        try {
          return await translate(flatStrings, { from: 'uz', to: targetLang });
        } catch (firstErr) {
          this.logger.warn(`Tarjima birinchi urinishda xato berdi (${targetLang}), qayta urinilmoqda...`);
          await new Promise((resolve) => setTimeout(resolve, 600));
          return await translate(flatStrings, { from: 'uz', to: targetLang });
        }
      };

      const [ruRaw, enRaw] = await Promise.all([
        translateWithRetry('ru'),
        translateWithRetry('en'),
      ]);

      // 3. Tarjima natijalarini asl obyekt strukturasiga qayta tiklash
      const reconstruct = (rawResults: any): Record<string, string | string[]> => {
        const textsArray: string[] = Array.isArray(rawResults)
          ? rawResults.map((r: any) => r.text)
          : [rawResults.text];

        const out: Record<string, string | string[]> = {};

        for (const [key, val] of Object.entries(texts)) {
          if (val === null || val === undefined) {
            out[key] = val;
            continue;
          }

          if (typeof val === 'string') {
            if (val.trim() === '') {
              out[key] = val;
            } else {
              const idx = mapping[key] as number;
              out[key] = idx !== undefined && textsArray[idx] !== undefined ? textsArray[idx] : val;
            }
          } else if (Array.isArray(val)) {
            const indices = mapping[key] as number[];
            if (!indices || indices.length === 0) {
              out[key] = val;
            } else {
              out[key] = indices.map((idx) => textsArray[idx] || '');
            }
          }
        }

        return out;
      };

      return {
        ru: reconstruct(ruRaw),
        en: reconstruct(enRaw),
      };
    } catch (error) {
      this.logger.error('Google Translate API xatosi:', error);
      throw new HttpException(
        'Tarjima xizmati vaqtincha ishlamayapti. Iltimos, keyinroq qayta urinib ko\'ring yoki qo\'lda kiriting.',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }
  }
}
