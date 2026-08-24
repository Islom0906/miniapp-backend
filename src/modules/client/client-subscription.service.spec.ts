import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import { ClientSubscriptionService } from './client-subscription.service';
import { ClientSubscription } from './schemas/client-subscription.schema';

describe('ClientSubscriptionService', () => {
  let service: ClientSubscriptionService;
  let mockSubscriptionModel: any;

  beforeEach(async () => {
    mockSubscriptionModel = jest.fn().mockImplementation((dto) => {
      return {
        ...dto,
        save: jest.fn().mockResolvedValue({
          ...dto,
          save: jest.fn(),
        }),
      };
    });

    mockSubscriptionModel.findOne = jest.fn();
    mockSubscriptionModel.find = jest.fn();
    mockSubscriptionModel.deleteOne = jest.fn();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ClientSubscriptionService,
        {
          provide: getModelToken(ClientSubscription.name),
          useValue: mockSubscriptionModel,
        },
      ],
    }).compile();

    service = module.get<ClientSubscriptionService>(ClientSubscriptionService);
  });

  describe('getSubscription', () => {
    it('should return existing subscription if found', async () => {
      const tenantId = new Types.ObjectId().toString();
      const clientId = new Types.ObjectId().toString();
      const existing = { tenantId, clientId, categories: [], isActive: true };

      mockSubscriptionModel.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue(existing),
      });

      const result = await service.getSubscription(tenantId, clientId);
      expect(result).toEqual(existing);
      expect(mockSubscriptionModel.findOne).toHaveBeenCalledWith({
        tenantId: new Types.ObjectId(tenantId),
        clientId: new Types.ObjectId(clientId),
      });
    });

    it('should create new subscription if not found', async () => {
      const tenantId = new Types.ObjectId().toString();
      const clientId = new Types.ObjectId().toString();

      mockSubscriptionModel.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      const result = await service.getSubscription(tenantId, clientId);
      expect(result.tenantId.toString()).toBe(tenantId);
      expect(result.clientId.toString()).toBe(clientId);
      expect(result.isActive).toBe(true);
    });
  });

  describe('getMatchingSubscriptions matching logic', () => {
    it('should filter subscriptions that match the product categories, price and attributes', async () => {
      const tenantId = new Types.ObjectId().toString();
      const categoryId = new Types.ObjectId();
      const product = {
        categoryId,
        price: 150000,
        discount_price: 0,
        attributes: new Map([['brand', 'Apple'], ['color', 'Black']]),
      };

      const mockSubscriptions = [
        // Match 1: same category, no price filter, matching brand
        {
          clientId: { telegramId: 111, isActive: true },
          categories: [categoryId],
          attributes: new Map([['brand', ['Apple', 'Samsung']]]),
          isActive: true,
        },
        // Match 2: no category filter, matching price range, matching color
        {
          clientId: { telegramId: 222, isActive: true },
          minPrice: 100000,
          maxPrice: 200000,
          attributes: new Map([['color', ['Black']]]),
          isActive: true,
        },
        // No Match: category mismatch
        {
          clientId: { telegramId: 333, isActive: true },
          categories: [new Types.ObjectId()],
          isActive: true,
        },
        // No Match: price out of range
        {
          clientId: { telegramId: 444, isActive: true },
          maxPrice: 100000,
          isActive: true,
        },
        // No Match: attribute mismatch
        {
          clientId: { telegramId: 555, isActive: true },
          attributes: new Map([['brand', ['Xiaomi']]]),
          isActive: true,
        },
      ];

      mockSubscriptionModel.find.mockReturnValue({
        populate: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue(mockSubscriptions),
      });

      const results = await service.getMatchingSubscriptions(tenantId, product);
      expect(results.length).toBe(2);
      expect((results[0].clientId as any).telegramId).toBe(111);
      expect((results[1].clientId as any).telegramId).toBe(222);
    });
  });
});
