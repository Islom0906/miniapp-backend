import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import * as ExcelJS from 'exceljs';
import PizZip = require('pizzip');
import { ProductService } from './product.service';
import { Product } from './schemas/product.schema';
import { SearchStatistic } from './schemas/search-statistic.schema';
import { ClientSubscriptionService } from '../client/client-subscription.service';
import { FileService } from '../../file/file.service';
import { extractImagesByRowFromExcel } from './utils/excel-image.util';
import { Types } from 'mongoose';

describe('ProductService Unit Tests', () => {
  let service: ProductService;
  let mockProductModel: any;
  let mockCategoryModel: any;
  let mockFileService: any;

  beforeEach(async () => {
    mockProductModel = jest.fn().mockImplementation((dto) => {
      return {
        ...dto,
        save: jest.fn().mockResolvedValue({
          ...dto,
          populate: jest.fn().mockResolvedValue({
            ...dto,
            populate: jest.fn().mockResolvedValue(dto),
          }),
        }),
      };
    });

    mockProductModel.find = jest.fn();
    mockProductModel.findById = jest.fn();
    mockProductModel.findByIdAndUpdate = jest.fn();
    mockProductModel.updateOne = jest.fn();
    mockProductModel.updateMany = jest.fn();
    mockProductModel.bulkWrite = jest.fn().mockResolvedValue({ ok: 1 });

    mockCategoryModel = {
      find: jest.fn().mockReturnValue({ exec: jest.fn().mockResolvedValue([]) }),
    };

    mockFileService = {
      uploadBuffers: jest.fn().mockImplementation(async (items: Array<{ buffer: Buffer; originalName: string }>) =>
        items.map((item) => ({
          _id: new Types.ObjectId(),
          url: `/medias/${item.originalName}`,
          name: item.originalName,
          storedName: item.originalName,
        })),
      ),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductService,
        {
          provide: getModelToken(Product.name),
          useValue: mockProductModel,
        },
        {
          provide: getModelToken(SearchStatistic.name),
          useValue: {},
        },
        {
          provide: getModelToken('Tenant'),
          useValue: {
            findOne: jest.fn().mockReturnValue({ exec: jest.fn().mockResolvedValue({ botToken: 'test' }) }),
          },
        },
        {
          provide: getModelToken('Client'),
          useValue: {},
        },
        {
          provide: getModelToken('Category'),
          useValue: mockCategoryModel,
        },
        {
          provide: ClientSubscriptionService,
          useValue: {
            getMatchingSubscriptions: jest.fn().mockResolvedValue([]),
          },
        },
        {
          provide: FileService,
          useValue: mockFileService,
        },
      ],
    }).compile();

    service = module.get<ProductService>(ProductService);
  });

  describe('create product pricing normalization', () => {
    it('should strip prices from variants when hasVariantPricing is false', async () => {
      const dto: any = {
        tenantId: new Types.ObjectId().toString(),
        categoryId: new Types.ObjectId().toString(),
        title: 'Product 1',
        price: 100,
        discount_price: 80,
        hasVariantPricing: false,
        variants: [
          { price: 120, discount_price: 90, attributes: { Color: 'Red' } },
          { price: 130, discount_price: 95, attributes: { Color: 'Blue' } },
        ],
      };

      const result = await service.create(dto);
      // Saved product variants should not contain individual prices
      const savedVariants = (service as any).normalizeProductPrices({ ...dto }).variants;
      expect(savedVariants[0].price).toBeUndefined();
      expect(savedVariants[0].discount_price).toBeUndefined();
    });

    it('should set main price to the lowest variant price when hasVariantPricing is true', async () => {
      const dto: any = {
        tenantId: new Types.ObjectId().toString(),
        categoryId: new Types.ObjectId().toString(),
        title: 'Product 2',
        price: 0,
        hasVariantPricing: true,
        variants: [
          { price: 150, discount_price: 130, attributes: { Color: 'Red' } },
          { price: 120, discount_price: 100, attributes: { Color: 'Blue' } },
        ],
      };

      const normalized = (service as any).normalizeProductPrices({ ...dto });
      expect(normalized.price).toBe(120);
      expect(normalized.discount_price).toBe(100);
      expect(normalized.variants[0].price).toBe(150);
      expect(normalized.variants[1].price).toBe(120);
    });

    it('should set main cost_price to the lowest variant cost_price when hasVariantPricing is true', async () => {
      const dto: any = {
        tenantId: new Types.ObjectId().toString(),
        categoryId: new Types.ObjectId().toString(),
        title: 'Product 2',
        price: 0,
        cost_price: 0,
        hasVariantPricing: true,
        variants: [
          { price: 150, discount_price: 130, cost_price: 100, attributes: { Color: 'Red' } },
          { price: 120, discount_price: 100, cost_price: 80, attributes: { Color: 'Blue' } },
        ],
      };

      const normalized = (service as any).normalizeProductPrices({ ...dto });
      expect(normalized.price).toBe(120);
      expect(normalized.discount_price).toBe(100);
      expect(normalized.cost_price).toBe(80);
    });

    it('should strip cost_price from variants when hasVariantPricing is false', async () => {
      const dto: any = {
        tenantId: new Types.ObjectId().toString(),
        categoryId: new Types.ObjectId().toString(),
        title: 'Product 1',
        price: 100,
        discount_price: 80,
        cost_price: 50,
        hasVariantPricing: false,
        variants: [
          { price: 120, discount_price: 90, cost_price: 60, attributes: { Color: 'Red' } },
        ],
      };

      const savedVariants = (service as any).normalizeProductPrices({ ...dto }).variants;
      expect(savedVariants[0].cost_price).toBeUndefined();
    });
  });

  describe('update product pricing normalization', () => {
    it('should correctly merge and calculate prices during update', async () => {
      const existingProduct = {
        _id: 'prod-123',
        price: 200,
        discount_price: 180,
        hasVariantPricing: false,
        variants: [],
      };

      mockProductModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(existingProduct),
      });

      mockProductModel.findByIdAndUpdate.mockReturnValue({
        populate: jest.fn().mockReturnValue({
          exec: jest.fn().mockResolvedValue({
            ...existingProduct,
            hasVariantPricing: true,
            price: 110,
          }),
        }),
      });

      const updateDto: any = {
        hasVariantPricing: true,
        variants: [
          { price: 150, discount_price: 140, attributes: { Size: 'M' } },
          { price: 110, discount_price: 90, attributes: { Size: 'L' } },
        ],
      };

      const result = await service.update('prod-123', updateDto);
      expect(mockProductModel.findByIdAndUpdate).toHaveBeenCalledWith(
        'prod-123',
        expect.objectContaining({
          $set: expect.objectContaining({
            price: 110,
            discount_price: 90,
            hasVariantPricing: true,
          }),
        }),
        expect.anything()
      );
    });
  });

  describe('excel import with embedded images', () => {
    const pngSignature = Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex');

    it('should include Rasmlar column in generated template', async () => {
      const buffer = await service.generateProductExcelTemplate();
      const wb = new ExcelJS.Workbook();
      await wb.xlsx.load(buffer as any);
      const ws = wb.getWorksheet('Mahsulotlar');

      expect(ws).toBeDefined();
      expect(ws!.getRow(1).getCell(11).text).toContain('Rasmlar');
    });

    it('should extract and save floating images per product row and preserve existing images when row has none', async () => {
      const tenantId = new Types.ObjectId().toString();
      const existingCategoryId = new Types.ObjectId();
      const existingProdWithImageId = new Types.ObjectId();
      const existingProdWithoutNewImageId = new Types.ObjectId();

      mockCategoryModel.find.mockReturnValue({
        exec: jest.fn().mockResolvedValue([
          { _id: existingCategoryId, name: 'Smartfonlar', filters: [] },
        ]),
      });

      mockProductModel.find.mockReturnValue({
        select: jest.fn().mockReturnValue({
          lean: jest.fn().mockReturnValue({
            exec: jest.fn().mockResolvedValue([
              { _id: existingProdWithImageId, title: 'Existing Updated With Image' },
              { _id: existingProdWithoutNewImageId, title: 'Existing Keep Old Image' },
            ]),
          }),
        }),
      });

      const wb = new ExcelJS.Workbook();
      const ws = wb.addWorksheet('Mahsulotlar');
      ws.addRow(['Mahsulot Nomi *', 'Kategoriya Nomi *', 'Narxi *']);
      ws.addRow(['New Product With 2 Images', 'Smartfonlar', 1000000]); // row 2
      ws.addRow(['Existing Updated With Image', 'Smartfonlar', 2000000]); // row 3
      ws.addRow(['Existing Keep Old Image', 'Smartfonlar', 3000000]); // row 4

      const imgId1 = wb.addImage({ buffer: pngSignature as any, extension: 'png' });
      const imgId2 = wb.addImage({ buffer: pngSignature as any, extension: 'png' });
      const imgId3 = wb.addImage({ buffer: pngSignature as any, extension: 'png' });

      // Two images in row 2 (0-based row 1)
      ws.addImage(imgId1, { tl: { col: 10, row: 1 }, br: { col: 11, row: 2 } } as any);
      ws.addImage(imgId2, { tl: { col: 11, row: 1 }, br: { col: 12, row: 2 } } as any);
      // Tall overflowing image anchored at row 3 (0-based row 2, spilling into row 4)
      ws.addImage(imgId3, { tl: { col: 10, row: 2.05 }, br: { col: 11, row: 5.5 } } as any);

      const xlsxBuffer = Buffer.from(await wb.xlsx.writeBuffer());
      const result = await service.importProductsFromExcel(xlsxBuffer, tenantId);

      expect(result.success).toBe(true);
      expect(result.createdCount).toBe(1);
      expect(result.updatedCount).toBe(2);
      expect(result.uploadedImagesCount).toBe(3);
      expect(mockFileService.uploadBuffers).toHaveBeenCalledTimes(2);

      const bulkOps = mockProductModel.bulkWrite.mock.calls[0][0];
      expect(bulkOps[0].insertOne.document.imageIds).toHaveLength(2);
      expect(bulkOps[1].updateOne.update.$set.imageIds).toHaveLength(1);
      expect(bulkOps[2].updateOne.update.$set.imageIds).toBeUndefined();
    });

    it('should extract Excel 365 RichData place-in-cell images via zip fallback', async () => {
      const wb = new ExcelJS.Workbook();
      const ws = wb.addWorksheet('Mahsulotlar');
      ws.addRow(['Mahsulot Nomi *', 'Kategoriya Nomi *', 'Narxi *', 'Rasmlar']);
      ws.addRow(['RichData Product', 'Smartfonlar', 1500000, '']);
      const baseBuffer = Buffer.from(await wb.xlsx.writeBuffer());

      // Patch zip with Excel 365 RichData structures (vm="1" on D2)
      const zip = new PizZip(baseBuffer);
      const sheetXml = zip.file('xl/worksheets/sheet1.xml')!.asText();
      const patchedSheetXml = sheetXml.replace(
        '<row r="2"',
        '<row r="2"',
      ).replace(
        '</row></sheetData>',
        '<c r="D2" vm="1"><v>#VALUE!</v></c></row></sheetData>',
      );
      zip.file('xl/worksheets/sheet1.xml', patchedSheetXml);
      zip.file(
        'xl/metadata.xml',
        '<?xml version="1.0" encoding="UTF-8"?><metadata><valueMetadata count="1"><bk><rc t="1" v="0"/></bk></valueMetadata></metadata>',
      );
      zip.file(
        'xl/richData/rdrichvalue.xml',
        '<?xml version="1.0" encoding="UTF-8"?><rvData count="1"><rv s="0"><v>0</v></rv></rvData>',
      );
      zip.file(
        'xl/richData/richValueRel.xml',
        '<?xml version="1.0" encoding="UTF-8"?><richValueRels><rel r:id="rId1"/></richValueRels>',
      );
      zip.file(
        'xl/richData/_rels/richValueRel.xml.rels',
        '<?xml version="1.0" encoding="UTF-8"?><Relationships><Relationship Id="rId1" Target="../media/image1.png"/></Relationships>',
      );
      zip.file('xl/media/image1.png', pngSignature);

      const patchedBuffer = zip.generate({ type: 'nodebuffer' });
      const wbLoaded = new ExcelJS.Workbook();
      await wbLoaded.xlsx.load(patchedBuffer as any);
      const wsLoaded = wbLoaded.getWorksheet('Mahsulotlar')!;

      const { imagesByRow, warnings } = extractImagesByRowFromExcel(patchedBuffer, wbLoaded, wsLoaded);
      expect(warnings).toHaveLength(0);
      expect(imagesByRow.get(2)).toHaveLength(1);
      expect(imagesByRow.get(2)![0].extension).toBe('png');
      expect(imagesByRow.get(2)![0].buffer.equals(pngSignature)).toBe(true);
    });
  });
});
