import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Basket, BasketDocument } from './schemas/basket.schema';
import { Product, ProductDocument } from '../product/schemas/product.schema';

@Injectable()
export class BasketService {
  constructor(
    @InjectModel(Basket.name) private readonly basketModel: Model<BasketDocument>,
    @InjectModel(Product.name) private readonly productModel: Model<ProductDocument>,
  ) {}

  async getOrCreateBasket(clientId: string, tenantId: string): Promise<BasketDocument> {
    let basket = await this.basketModel.findOne({ clientId: new Types.ObjectId(clientId) })
      .populate({
        path: 'items.productId',
        populate: { path: 'imageIds', model: 'File' }
      })
      .exec();

    if (!basket) {
      basket = new this.basketModel({
        clientId: new Types.ObjectId(clientId),
        tenantId: new Types.ObjectId(tenantId),
        items: [],
      });
      await basket.save();
      
      // Fetch again to populate
      basket = await this.basketModel.findOne({ clientId: new Types.ObjectId(clientId) })
        .populate({
          path: 'items.productId',
          populate: { path: 'imageIds', model: 'File' }
        })
        .exec();
    }
    return basket;
  }

  async addToBasket(clientId: string, tenantId: string, productId: string, variantId?: string, quantityToAdd = 1): Promise<BasketDocument> {
    const product = await this.productModel.findById(productId).exec();
    if (!product) {
      throw new NotFoundException(`Mahsulot topilmadi`);
    }
    if (product.tenantId.toString() !== tenantId) {
      throw new BadRequestException(`Ushbu mahsulot do'konga tegishli emas`);
    }

    // Omborda borligini tekshirish (inStock)
    if (variantId) {
      const variant = product.variants?.find(v => (v as any)._id.toString() === variantId);
      if (!variant) {
        throw new NotFoundException(`Mahsulot varianti topilmadi`);
      }
      if (variant.inStock === false) {
        throw new BadRequestException(`Mahsulot varianti omborda qolmagan`);
      }
    } else {
      if (product.inStock === false) {
        throw new BadRequestException(`Mahsulot omborda qolmagan`);
      }
    }

    const basket = await this.getOrCreateBasket(clientId, tenantId);
    
    // Guruhlash tekshiruvi (productId va variantId bo'yicha)
    const itemIndex = basket.items.findIndex(item => 
      item.productId._id.toString() === productId && 
      (variantId ? item.variantId?.toString() === variantId : !item.variantId)
    );

    if (itemIndex > -1) {
      basket.items[itemIndex].quantity += quantityToAdd;
    } else {
      basket.items.push({
        productId: new Types.ObjectId(productId),
        variantId: variantId ? new Types.ObjectId(variantId) : undefined,
        quantity: quantityToAdd,
      });
    }

    await basket.save();
    return this.getOrCreateBasket(clientId, tenantId);
  }

  async updateItemQuantity(clientId: string, tenantId: string, productId: string, variantId: string | undefined, quantity: number): Promise<BasketDocument> {
    const basket = await this.getOrCreateBasket(clientId, tenantId);
    
    const itemIndex = basket.items.findIndex(item => 
      item.productId._id.toString() === productId && 
      (variantId ? item.variantId?.toString() === variantId : !item.variantId)
    );

    if (itemIndex > -1) {
      if (quantity <= 0) {
        basket.items.splice(itemIndex, 1);
      } else {
        // Omborni qayta tekshirish
        const product = await this.productModel.findById(productId).exec();
        if (!product) {
          throw new NotFoundException(`Mahsulot topilmadi`);
        }
        if (variantId) {
          const variant = product.variants?.find(v => (v as any)._id.toString() === variantId);
          if (!variant || variant.inStock === false) {
            throw new BadRequestException(`Mahsulot varianti omborda qolmagan`);
          }
        } else {
          if (product.inStock === false) {
            throw new BadRequestException(`Mahsulot omborda qolmagan`);
          }
        }
        basket.items[itemIndex].quantity = quantity;
      }
      await basket.save();
    } else if (quantity > 0) {
      return this.addToBasket(clientId, tenantId, productId, variantId, quantity);
    }

    return this.getOrCreateBasket(clientId, tenantId);
  }

  async removeItem(clientId: string, tenantId: string, productId: string, variantId?: string): Promise<BasketDocument> {
    const basket = await this.getOrCreateBasket(clientId, tenantId);
    basket.items = basket.items.filter(item => 
      !(item.productId._id.toString() === productId && 
        (variantId ? item.variantId?.toString() === variantId : !item.variantId))
    );
    await basket.save();
    return this.getOrCreateBasket(clientId, tenantId);
  }

  async clearBasket(clientId: string): Promise<void> {
    await this.basketModel.updateOne(
      { clientId: new Types.ObjectId(clientId) },
      { $set: { items: [] } }
    ).exec();
  }
}
