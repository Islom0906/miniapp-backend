import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Category, CategoryDocument } from './schemas/category.schema';
import { CreateCategoryDto, UpdateCategoryDto } from './dto/create-category.dto';
import { ProductService } from '../product/product.service';
import { Tenant, TenantDocument } from '../tenant/schemas/tenant.schema';
import { getLocalizedFieldExpr, getLocalizedCategoryFiltersExpr } from '../../common/utils/multilingual-projection.util';
import * as ExcelJS from 'exceljs';

@Injectable()
export class CategoryService {
  constructor(
    @InjectModel(Category.name) private readonly categoryModel: Model<CategoryDocument>,
    @InjectModel(Tenant.name) private readonly tenantModel: Model<TenantDocument>,
    private readonly productService: ProductService,
  ) {}

  async create(createCategoryDto: CreateCategoryDto): Promise<CategoryDocument> {
    const { tenantId, image, ...rest } = createCategoryDto;
    const category = new this.categoryModel({
      ...rest,
      tenantId: new Types.ObjectId(tenantId),
      image: image ? new Types.ObjectId(image) : null,
    });
    const saved = await category.save();
    return saved.populate('image');
  }

  async findAllByTenant(tenantId: string, includeProductCount = false, lang?: string): Promise<any[]> {
    if (!Types.ObjectId.isValid(tenantId)) {
      throw new BadRequestException('Invalid tenant ID');
    }

    const tId = new Types.ObjectId(tenantId);
    const pipeline: any[] = [
      {
        $match: {
          tenantId: tId,
          isDeleted: { $ne: true },
        },
      },
      { $sort: { createdAt: 1 } },
      {
        $lookup: {
          from: 'files',
          localField: 'image',
          foreignField: '_id',
          as: 'image',
        },
      },
      {
        $unwind: { path: '$image', preserveNullAndEmptyArrays: true },
      },
      {
        $addFields: {
          id: { $toString: '$_id' },
        },
      },
    ];

    if (lang) {
      pipeline.push(
        {
          $addFields: {
            name: getLocalizedFieldExpr('name', lang),
            filters: getLocalizedCategoryFiltersExpr(lang),
          },
        },
        {
          $project: {
            name_ru: 0,
            name_en: 0,
          },
        },
      );
    }

    const categories = await this.categoryModel.aggregate(pipeline).exec();

    if (!includeProductCount) {
      return categories;
    }

    const countsMap = await this.productService.getProductCountsByCategory(tenantId);
    return categories.map(cat => {
      cat.productCount = countsMap[cat._id.toString()] || 0;
      return cat;
    });
  }

  async findOne(id: string, lang?: string): Promise<any> {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException(`Category with ID "${id}" not found`);
    }

    const pipeline: any[] = [
      {
        $match: {
          _id: new Types.ObjectId(id),
          isDeleted: { $ne: true },
        },
      },
      {
        $lookup: {
          from: 'files',
          localField: 'image',
          foreignField: '_id',
          as: 'image',
        },
      },
      {
        $unwind: { path: '$image', preserveNullAndEmptyArrays: true },
      },
      {
        $addFields: {
          id: { $toString: '$_id' },
        },
      },
    ];

    if (lang) {
      pipeline.push(
        {
          $addFields: {
            name: getLocalizedFieldExpr('name', lang),
            filters: getLocalizedCategoryFiltersExpr(lang),
          },
        },
        {
          $project: {
            name_ru: 0,
            name_en: 0,
          },
        },
      );
    }

    const results = await this.categoryModel.aggregate(pipeline).exec();

    if (!results || results.length === 0) {
      throw new NotFoundException(`Category with ID "${id}" not found`);
    }

    return results[0];
  }


  async update(id: string, updateCategoryDto: UpdateCategoryDto): Promise<CategoryDocument> {
    const updateData: any = { ...updateCategoryDto };
    if (updateCategoryDto.image) {
      updateData.image = new Types.ObjectId(updateCategoryDto.image);
    } else if (updateCategoryDto.image === null) {
      updateData.image = null;
    }

    const category = await this.categoryModel.findOneAndUpdate(
      { _id: id, isDeleted: { $ne: true } },
      { $set: updateData },
      { new: true },
    )
      .populate('image')
      .exec();

    if (!category) {
      throw new NotFoundException(`Category with ID "${id}" not found`);
    }
    return category;
  }

  async remove(id: string): Promise<void> {
    const result = await this.categoryModel.updateOne(
      { _id: id, isDeleted: { $ne: true } },
      { $set: { isDeleted: true } }
    ).exec();
    if (result.matchedCount === 0) {
      throw new NotFoundException(`Category with ID "${id}" not found`);
    }
  }

  async generateExcelTemplate(tenantId?: string): Promise<Buffer> {
    let tenantName = '';
    if (tenantId && Types.ObjectId.isValid(tenantId)) {
      const tenant = await this.tenantModel.findById(tenantId).exec();
      if (tenant) {
        tenantName = tenant.name;
      }
    }

    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'MiniApp Admin';
    workbook.created = new Date();

    // Sheet 1: Kategoriyalar
    const worksheet = workbook.addWorksheet('Kategoriyalar', {
      views: [{ showGridLines: true }],
    });

    // Setup Columns
    worksheet.columns = [
      { key: 'categoryName', width: 30 },
      { key: 'filterKey', width: 25 },
      { key: 'filterValues', width: 50 },
    ];

    // Row 1: Table Header (Starts directly at row 1)
    const headerRow = worksheet.addRow([
      'Kategoriya Nomi *',
      'Filtr Nomi',
      'Filtr Qiymatlari (vergul bilan)',
    ]);
    headerRow.height = 28;
    headerRow.eachCell((cell) => {
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF4F46E5' }, // Indigo 600
      };
      cell.font = {
        bold: true,
        color: { argb: 'FFFFFFFF' },
        size: 11,
      };
      cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
      cell.border = {
        top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        bottom: { style: 'medium', color: { argb: 'FF3730A3' } },
        right: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      };
    });

    // Sample data rows - clean 3 columns (Category Name, Filter Name, Filter Values)
    const sampleRows = [
      ['Smartfonlar', 'Brend', 'Apple, Samsung, Xiaomi'],
      ['Smartfonlar', 'Xotira', '128GB, 256GB, 512GB, 1TB'],
      ['Smartfonlar', 'Rangi', 'Qora, Oq, Moviy, Yashil'],
      ['Noutbuklar', 'Brend', 'Apple, ASUS, Lenovo, HP, Dell'],
      ['Noutbuklar', 'RAM', '8GB, 16GB, 32GB, 64GB'],
      ['Noutbuklar', 'Protsessor', 'Core i5, Core i7, Core i9, Apple M2, Apple M3'],
      ['Aksessuarlar', 'Turi', "Quloqchin, G'ilof, Zaryadlovchi, Shisha"],
      ['Aksessuarlar', 'Ulanish turi', 'Bluetooth, Type-C, Lightning, USB'],
      ['Kiyimlar', "O'lcham", 'S, M, L, XL, XXL, 3XL'],
      ['Kiyimlar', 'Rangi', "Qora, Oq, Ko'k, Qizil, Kulrang"],
    ];

    sampleRows.forEach((rowValues) => {
      const row = worksheet.addRow(rowValues);
      row.height = 24;
      row.eachCell((cell, colNumber) => {
        cell.alignment = { vertical: 'middle', wrapText: true };
        cell.font = { size: 10, color: { argb: 'FF1E293B' } };
        cell.border = {
          top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
          left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
          bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
          right: { style: 'thin', color: { argb: 'FFE2E8F0' } },
        };
        if (colNumber === 1) {
          cell.font = { bold: true, size: 10, color: { argb: 'FF0F172A' } };
        } else if (colNumber === 2) {
          cell.font = { bold: true, size: 10, color: { argb: 'FF4338CA' } };
        }
      });
    });

    // Sheet 2: Qo'llanma (Instructions)
    const guideSheet = workbook.addWorksheet("Qo'llanma");
    guideSheet.columns = [{ width: 28 }, { width: 85 }];
    const titleRow = guideSheet.addRow(["Ko'rsatma", "Kategoriyalar va filtrlarni alohida qatorlarda kiritish"]);
    titleRow.font = { bold: true, size: 12 };
    guideSheet.addRow([]);

    const instructions = [
      ["1. Kategoriya Nomi", "Kategoriya nomi yoziladi (Masalan: Smartfonlar). Bir nechta filtr qo'shish uchun kategoriya nomini har bir qatorda takrorlashingiz mumkin."],
      ["2. Filtr Nomi", "Har bir qatorda bitta filtr nomi yoziladi (Masalan: Brend yoki Xotira yoki Rangi)."],
      ["3. Filtr Qiymatlari", "Ushbu filtrga tegishli barcha variantlar vergul (',') bilan ajratib yoziladi (Masalan: Apple, Samsung, Xiaomi)."],
      ["4. Filtrsiz Kategoriya", "Agar kategoriyada filtr bo'lmasa, faqat Kategoriya Nomi yoziladi, Filtr Nomi va Qiymatlari bo'sh qoldiriladi."],
      ["5. Ommaviy birlashish", "Bir xil nomli kategoriyaning barcha filtrlari avtomatik tarzda bitta kategoriya ichiga yig'iladi va saqlanadi."],
    ];

    instructions.forEach(([step, desc]) => {
      const r = guideSheet.addRow([step, desc]);
      r.font = { size: 10 };
      r.alignment = { vertical: 'middle', wrapText: true };
    });

    const buffer = await workbook.xlsx.writeBuffer();
    return Buffer.from(buffer);
  }

  async importFromExcel(
    fileBuffer: Buffer,
    defaultTenantId?: string,
  ): Promise<{
    success: boolean;
    message: string;
    totalProcessed: number;
    createdCount: number;
    updatedCount: number;
    errors: string[];
  }> {
    if (!fileBuffer || fileBuffer.length === 0) {
      throw new BadRequestException("Excel fayl topilmadi yoki bo'sh");
    }

    const workbook = new ExcelJS.Workbook();
    try {
      await workbook.xlsx.load(fileBuffer as any);
    } catch (err) {
      throw new BadRequestException('Yaroqsiz Excel fayl formati');
    }

    const worksheet = workbook.getWorksheet('Kategoriyalar') || workbook.worksheets[0];
    if (!worksheet) {
      throw new BadRequestException('Excel faylda sahifa (worksheet) topilmadi');
    }

    // Step 1: Detect Tenant ID from metadata/header if defaultTenantId not provided
    let detectedTenantId = defaultTenantId && Types.ObjectId.isValid(defaultTenantId) ? defaultTenantId : '';

    if (!detectedTenantId) {
      // Check top 3 rows for any 24-hex ObjectId string
      for (let r = 1; r <= Math.min(worksheet.rowCount, 3); r++) {
        const row = worksheet.getRow(r);
        row.eachCell((cell) => {
          const val = (cell.text || '').trim();
          if (Types.ObjectId.isValid(val) && val.length === 24) {
            detectedTenantId = val;
          }
        });
        if (detectedTenantId) break;
      }
    }

    const errors: string[] = [];
    let lastSeenCategoryName = '';
    let lastSeenTenantId = detectedTenantId;

    // Group categories and their row-by-row filters
    // Key: `${tenantId}:::${categoryName.toLowerCase()}`
    const categoryGroups = new Map<
      string,
      {
        categoryName: string;
        tenantId: string;
        filtersMap: Map<string, { originalKey: string; values: Set<string> }>;
      }
    >();

    // Step 2: Iterate data rows and group them
    for (let rowNumber = 1; rowNumber <= worksheet.rowCount; rowNumber++) {
      const row = worksheet.getRow(rowNumber);
      if (!row || !row.hasValues) continue;

      const cell1 = (row.getCell(1).text || '').trim();
      const cell2 = (row.getCell(2).text || '').trim();
      const cell3 = (row.getCell(3).text || '').trim();
      const cell4 = (row.getCell(4).text || '').trim();

      // Skip empty, metadata, or header rows
      if (
        cell1.toLowerCase().includes('tenant id') ||
        cell1.toLowerCase().includes('kategoriya nomi') ||
        cell1.toLowerCase().includes('category name') ||
        cell1.toLowerCase() === 'nomi' ||
        cell1.toLowerCase() === 'name'
      ) {
        continue;
      }

      // Check category name: use cell1 or inherit from previous row if continuing filters
      let categoryName = cell1;
      if (!categoryName && lastSeenCategoryName && (cell2 || cell3)) {
        categoryName = lastSeenCategoryName;
      }

      if (!categoryName) continue;

      lastSeenCategoryName = categoryName;

      // Check tenant ID: cell4 or cell3 (if 24-hex) or lastSeenTenantId
      let rowTenantId = detectedTenantId;
      if (cell4 && Types.ObjectId.isValid(cell4) && cell4.length === 24) {
        rowTenantId = cell4;
      } else if (cell3 && Types.ObjectId.isValid(cell3) && cell3.length === 24) {
        rowTenantId = cell3;
      } else if (lastSeenTenantId && Types.ObjectId.isValid(lastSeenTenantId)) {
        rowTenantId = lastSeenTenantId;
      }

      if (!rowTenantId || !Types.ObjectId.isValid(rowTenantId)) {
        errors.push(`Qator ${rowNumber}: "${categoryName}" uchun Tenant ID aniqlanmadi`);
        continue;
      }

      lastSeenTenantId = rowTenantId;

      const groupKey = `${rowTenantId}:::${categoryName.toLowerCase()}`;
      if (!categoryGroups.has(groupKey)) {
        categoryGroups.set(groupKey, {
          categoryName,
          tenantId: rowTenantId,
          filtersMap: new Map(),
        });
      }

      const categoryGroup = categoryGroups.get(groupKey)!;

      // Parse filters from this row
      // Scenario A: Standard row format (Col 2 = Filter Name, Col 3 = Filter Values)
      if (cell2 && !cell2.includes('|') && !cell2.includes(';')) {
        let filterKey = cell2.trim();
        let valString = cell3;

        // If cell2 contains a single colon e.g. "Brend: Apple, Samsung"
        if (filterKey.includes(':')) {
          const colonIdx = filterKey.indexOf(':');
          valString = filterKey.substring(colonIdx + 1).trim() + (cell3 ? `, ${cell3}` : '');
          filterKey = filterKey.substring(0, colonIdx).trim();
        }

        if (filterKey) {
          const lowerKey = filterKey.toLowerCase();
          if (!categoryGroup.filtersMap.has(lowerKey)) {
            categoryGroup.filtersMap.set(lowerKey, {
              originalKey: filterKey,
              values: new Set(),
            });
          }

          if (valString) {
            valString
              .split(',')
              .map((v) => v.trim())
              .filter(Boolean)
              .forEach((v) => categoryGroup.filtersMap.get(lowerKey)!.values.add(v));
          }
        }
      }
      // Scenario B: Combined format (Col 2 has "Brend: Apple | RAM: 8GB")
      else if (cell2 && (cell2.includes('|') || cell2.includes(';') || cell2.includes(':'))) {
        const filterTokens = cell2.split(/[|;\n\r]+/).map((t) => t.trim()).filter(Boolean);
        for (const token of filterTokens) {
          const colonIndex = token.indexOf(':');
          if (colonIndex > 0) {
            const key = token.substring(0, colonIndex).trim();
            const valStr = token.substring(colonIndex + 1).trim();
            const lowerKey = key.toLowerCase();

            if (!categoryGroup.filtersMap.has(lowerKey)) {
              categoryGroup.filtersMap.set(lowerKey, {
                originalKey: key,
                values: new Set(),
              });
            }

            valStr
              .split(',')
              .map((v) => v.trim())
              .filter(Boolean)
              .forEach((v) => categoryGroup.filtersMap.get(lowerKey)!.values.add(v));
          }
        }
      }
    }

    let createdCount = 0;
    let updatedCount = 0;

    // Step 3: Save each grouped category to database
    for (const group of categoryGroups.values()) {
      const { categoryName, tenantId: targetTenantId, filtersMap } = group;

      const parsedFilters = Array.from(filtersMap.values()).map((f) => ({
        key: f.originalKey,
        values: Array.from(f.values),
      }));

      try {
        const escapedName = categoryName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const existing = await this.categoryModel
          .findOne({
            tenantId: new Types.ObjectId(targetTenantId),
            name: { $regex: new RegExp(`^${escapedName}$`, 'i') },
            isDeleted: { $ne: true },
          })
          .exec();

        if (existing) {
          // Merge existing filters with new filters
          const dbFilterMap = new Map<string, { originalKey: string; values: Set<string> }>();

          for (const f of existing.filters || []) {
            dbFilterMap.set(f.key.toLowerCase(), {
              originalKey: f.key,
              values: new Set(f.values || []),
            });
          }

          for (const f of parsedFilters) {
            const lower = f.key.toLowerCase();
            if (!dbFilterMap.has(lower)) {
              dbFilterMap.set(lower, {
                originalKey: f.key,
                values: new Set(f.values),
              });
            } else {
              const item = dbFilterMap.get(lower)!;
              f.values.forEach((v) => item.values.add(v));
            }
          }

          existing.filters = Array.from(dbFilterMap.values()).map((item) => ({
            key: item.originalKey,
            values: Array.from(item.values),
          }));

          await existing.save();
          updatedCount++;
        } else {
          // Create new category
          const newCategory = new this.categoryModel({
            tenantId: new Types.ObjectId(targetTenantId),
            name: categoryName,
            filters: parsedFilters,
          });
          await newCategory.save();
          createdCount++;
        }
      } catch (err: any) {
        errors.push(`"${categoryName}" kategoriyasini saqlashda xatolik: ${err.message}`);
      }
    }

    const totalProcessed = createdCount + updatedCount;
    if (totalProcessed === 0 && errors.length > 0) {
      throw new BadRequestException({
        message: 'Kategoriyalarni import qilishda xatolik yuz berdi',
        errors,
      });
    }

    return {
      success: true,
      message: `Import muvaffaqiyatli yakunlandi: ${createdCount} ta yangi kategoriya qo'shildi, ${updatedCount} ta yangilandi.`,
      totalProcessed,
      createdCount,
      updatedCount,
      errors,
    };
  }
}
