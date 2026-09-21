import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { ProductService } from './product.service';
import { Product } from './schemas/product.schema';
import { SearchStatistic } from './schemas/search-statistic.schema';
import { ClientSubscriptionService } from '../client/client-subscription.service';
import { Types } from 'mongoose';

describe('ProductService Unit Tests', () => {
  let service: ProductService;
  let mockProductModel: any;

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

    mockProductModel.findById = jest.fn();
    mockProductModel.findByIdAndUpdate = jest.fn();
    mockProductModel.updateOne = jest.fn();
    mockProductModel.updateMany = jest.fn();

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
          useValue: {
            find: jest.fn().mockReturnValue({ exec: jest.fn().mockResolvedValue([]) }),
          },
        },
        {
          provide: ClientSubscriptionService,
          useValue: {
            getMatchingSubscriptions: jest.fn().mockResolvedValue([]),
          },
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
});
