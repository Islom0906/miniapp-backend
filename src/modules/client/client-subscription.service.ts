import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { ClientSubscription, ClientSubscriptionDocument } from './schemas/client-subscription.schema';
import { UpdateSubscriptionDto } from './dto/subscribe.dto';

@Injectable()
export class ClientSubscriptionService {
  constructor(
    @InjectModel(ClientSubscription.name)
    private readonly subscriptionModel: Model<ClientSubscriptionDocument>,
  ) {}

  async getSubscription(tenantId: string, clientId: string): Promise<ClientSubscriptionDocument> {
    let subscription = await this.subscriptionModel.findOne({
      tenantId: new Types.ObjectId(tenantId),
      clientId: new Types.ObjectId(clientId),
    }).exec();

    if (!subscription) {
      subscription = new this.subscriptionModel({
        tenantId: new Types.ObjectId(tenantId),
        clientId: new Types.ObjectId(clientId),
        categories: [],
        attributes: {},
        isActive: true,
      });
      await subscription.save();
    }

    return subscription;
  }

  async updateSubscription(
    tenantId: string,
    clientId: string,
    dto: UpdateSubscriptionDto,
  ): Promise<ClientSubscriptionDocument> {
    const subscription = await this.getSubscription(tenantId, clientId);

    if (dto.categories !== undefined) {
      subscription.categories = dto.categories.map(id => new Types.ObjectId(id));
    }
    if (dto.minPrice !== undefined) {
      subscription.minPrice = dto.minPrice;
    }
    if (dto.maxPrice !== undefined) {
      subscription.maxPrice = dto.maxPrice;
    }
    if (dto.attributes !== undefined) {
      subscription.attributes = new Map(Object.entries(dto.attributes));
    }
    if (dto.isActive !== undefined) {
      subscription.isActive = dto.isActive;
    }

    return subscription.save();
  }

  async deleteSubscription(tenantId: string, clientId: string): Promise<void> {
    const result = await this.subscriptionModel.deleteOne({
      tenantId: new Types.ObjectId(tenantId),
      clientId: new Types.ObjectId(clientId),
    }).exec();

    if (result.deletedCount === 0) {
      throw new NotFoundException('Obuna topilmadi');
    }
  }

  async getMatchingSubscriptions(tenantId: string, product: any): Promise<ClientSubscriptionDocument[]> {
    const subscriptions = await this.subscriptionModel.find({
      tenantId: new Types.ObjectId(tenantId),
      isActive: true,
    }).populate('clientId').exec();

    return subscriptions.filter(sub => {
      // 1. Check categories
      if (sub.categories && sub.categories.length > 0) {
        const matchesCategory = sub.categories.some(
          catId => catId.toString() === product.categoryId.toString()
        );
        if (!matchesCategory) return false;
      }

      // 2. Check price (use discount_price if available, otherwise base price)
      const priceToCheck = product.discount_price && product.discount_price > 0 ? product.discount_price : product.price;
      if (sub.minPrice !== undefined && sub.minPrice !== null && priceToCheck < sub.minPrice) {
        return false;
      }
      if (sub.maxPrice !== undefined && sub.maxPrice !== null && priceToCheck > sub.maxPrice) {
        return false;
      }

      // 3. Check attributes
      if (sub.attributes && sub.attributes.size > 0) {
        for (const [key, allowedValues] of sub.attributes.entries()) {
          const productValue = product.attributes instanceof Map 
            ? product.attributes.get(key) 
            : product.attributes?.[key];
          if (!productValue || !allowedValues.includes(productValue)) {
            return false;
          }
        }
      }

      return true;
    });
  }
}
