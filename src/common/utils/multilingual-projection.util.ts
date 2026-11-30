import { SupportedLanguage } from '../dto/language-query.dto';

/**
 * MongoDB Aggregation Pipeline uchun bitta matnli maydonning tilga mos ifodasini qaytaradi.
 * Agar so'ralgan tildagi maydon mavjud bo'lmasa yoki bo'sh bo'lsa, asosiy (uz) maydonga qaytadi (fallback).
 *
 * @param baseField Asosiy maydon nomi (masalan: 'title', 'text', 'name', 'description')
 * @param lang Tanlangan til kodi ('uz' | 'ru' | 'en')
 */
export function getLocalizedFieldExpr(baseField: string, lang?: string): any {
  const normalizedLang = (lang || 'uz').toLowerCase() as SupportedLanguage;

  if (normalizedLang === 'ru') {
    return {
      $ifNull: [
        {
          $cond: [
            { $in: [`$${baseField}_ru`, ['', null]] },
            null,
            `$${baseField}_ru`,
          ],
        },
        `$${baseField}`,
      ],
    };
  }

  if (normalizedLang === 'en') {
    return {
      $ifNull: [
        {
          $cond: [
            { $in: [`$${baseField}_en`, ['', null]] },
            null,
            `$${baseField}_en`,
          ],
        },
        `$${baseField}`,
      ],
    };
  }

  return `$${baseField}`;
}

/**
 * MongoDB Aggregation Pipeline uchun ProductOption massivini tanlangan tilga moslashtirish ifodasi.
 */
export function getLocalizedProductOptionsExpr(lang?: string): any {
  const normalizedLang = (lang || 'uz').toLowerCase() as SupportedLanguage;

  if (normalizedLang === 'ru') {
    return {
      $map: {
        input: { $ifNull: ['$options', []] },
        as: 'opt',
        in: {
          name: {
            $ifNull: [
              {
                $cond: [
                  { $in: ['$$opt.name_ru', ['', null]] },
                  null,
                  '$$opt.name_ru',
                ],
              },
              '$$opt.name',
            ],
          },
          values: {
            $ifNull: [
              {
                $cond: [
                  {
                    $or: [
                      { $eq: [{ $size: { $ifNull: ['$$opt.values_ru', []] } }, 0] },
                      { $eq: ['$$opt.values_ru', null] },
                    ],
                  },
                  null,
                  '$$opt.values_ru',
                ],
              },
              '$$opt.values',
            ],
          },
        },
      },
    };
  }

  if (normalizedLang === 'en') {
    return {
      $map: {
        input: { $ifNull: ['$options', []] },
        as: 'opt',
        in: {
          name: {
            $ifNull: [
              {
                $cond: [
                  { $in: ['$$opt.name_en', ['', null]] },
                  null,
                  '$$opt.name_en',
                ],
              },
              '$$opt.name',
            ],
          },
          values: {
            $ifNull: [
              {
                $cond: [
                  {
                    $or: [
                      { $eq: [{ $size: { $ifNull: ['$$opt.values_en', []] } }, 0] },
                      { $eq: ['$$opt.values_en', null] },
                    ],
                  },
                  null,
                  '$$opt.values_en',
                ],
              },
              '$$opt.values',
            ],
          },
        },
      },
    };
  }

  return {
    $map: {
      input: { $ifNull: ['$options', []] },
      as: 'opt',
      in: {
        name: '$$opt.name',
        values: '$$opt.values',
      },
    },
  };
}

/**
 * MongoDB Aggregation Pipeline uchun CategoryFilter massivini tanlangan tilga moslashtirish ifodasi.
 */
export function getLocalizedCategoryFiltersExpr(lang?: string): any {
  const normalizedLang = (lang || 'uz').toLowerCase() as SupportedLanguage;

  if (normalizedLang === 'ru') {
    return {
      $map: {
        input: { $ifNull: ['$filters', []] },
        as: 'flt',
        in: {
          key: {
            $ifNull: [
              {
                $cond: [
                  { $in: ['$$flt.key_ru', ['', null]] },
                  null,
                  '$$flt.key_ru',
                ],
              },
              '$$flt.key',
            ],
          },
          values: {
            $ifNull: [
              {
                $cond: [
                  {
                    $or: [
                      { $eq: [{ $size: { $ifNull: ['$$flt.values_ru', []] } }, 0] },
                      { $eq: ['$$flt.values_ru', null] },
                    ],
                  },
                  null,
                  '$$flt.values_ru',
                ],
              },
              '$$flt.values',
            ],
          },
        },
      },
    };
  }

  if (normalizedLang === 'en') {
    return {
      $map: {
        input: { $ifNull: ['$filters', []] },
        as: 'flt',
        in: {
          key: {
            $ifNull: [
              {
                $cond: [
                  { $in: ['$$flt.key_en', ['', null]] },
                  null,
                  '$$flt.key_en',
                ],
              },
              '$$flt.key',
            ],
          },
          values: {
            $ifNull: [
              {
                $cond: [
                  {
                    $or: [
                      { $eq: [{ $size: { $ifNull: ['$$flt.values_en', []] } }, 0] },
                      { $eq: ['$$flt.values_en', null] },
                    ],
                  },
                  null,
                  '$$flt.values_en',
                ],
              },
              '$$flt.values',
            ],
          },
        },
      },
    };
  }

  return {
    $map: {
      input: { $ifNull: ['$filters', []] },
      as: 'flt',
      in: {
        key: '$$flt.key',
        values: '$$flt.values',
      },
    },
  };
}

/**
 * JS obyekti (masalan, findOne/findById natijasi) uchun xotirada tilni lokalizatsiya qilish yordamchisi.
 */
export function localizeObject<T extends Record<string, any>>(
  doc: T,
  lang?: string,
  fieldConfigs: Array<{
    field: string;
    isNestedOptions?: boolean;
    isNestedFilters?: boolean;
    isNestedCharacteristics?: boolean;
  }> = [],
): T {
  if (!doc) return doc;
  // Til ko'rsatilmagan bo'lsa (masalan, admin paneldan getById qilinganda),
  // barcha tillardagi maydonlar (_ru, _en) to'liq holda qaytarilishi kerak
  if (!lang) return doc;

  const result: any = { ...doc };
  const normalizedLang = lang.toLowerCase() as SupportedLanguage;

  for (const config of fieldConfigs) {
    const f = config.field;

    if (config.isNestedCharacteristics && Array.isArray(result[f])) {
      result[f] = result[f].map((char: any) => {
        let key = char.key;
        let value = char.value;
        if (normalizedLang === 'ru') {
          if (char.key_ru) key = char.key_ru;
          if (char.value_ru) value = char.value_ru;
        } else if (normalizedLang === 'en') {
          if (char.key_en) key = char.key_en;
          if (char.value_en) value = char.value_en;
        }
        return { key, value };
      });
      continue;
    }

    if (config.isNestedOptions && Array.isArray(result[f])) {
      result[f] = result[f].map((opt: any) => {
        let name = opt.name;
        let values = opt.values;
        if (normalizedLang === 'ru') {
          if (opt.name_ru) name = opt.name_ru;
          if (Array.isArray(opt.values_ru) && opt.values_ru.length > 0) values = opt.values_ru;
        } else if (normalizedLang === 'en') {
          if (opt.name_en) name = opt.name_en;
          if (Array.isArray(opt.values_en) && opt.values_en.length > 0) values = opt.values_en;
        }
        return { name, values };
      });
      continue;
    }

    if (config.isNestedFilters && Array.isArray(result[f])) {
      result[f] = result[f].map((flt: any) => {
        let key = flt.key;
        let values = flt.values;
        if (normalizedLang === 'ru') {
          if (flt.key_ru) key = flt.key_ru;
          if (Array.isArray(flt.values_ru) && flt.values_ru.length > 0) values = flt.values_ru;
        } else if (normalizedLang === 'en') {
          if (flt.key_en) key = flt.key_en;
          if (Array.isArray(flt.values_en) && flt.values_en.length > 0) values = flt.values_en;
        }
        return { key, values };
      });
      continue;
    }

    // Oddiy matnli maydon
    if (normalizedLang === 'ru' && result[`${f}_ru`]) {
      result[f] = result[`${f}_ru`];
    } else if (normalizedLang === 'en' && result[`${f}_en`]) {
      result[f] = result[`${f}_en`];
    }
  }

  // Barcha _ru va _en bilan tugovchi yordamchi maydonlarni yakuniy javobdan o'chirish
  for (const key of Object.keys(result)) {
    if (key.endsWith('_ru') || key.endsWith('_en')) {
      delete result[key];
    }
  }

  return result;
}
