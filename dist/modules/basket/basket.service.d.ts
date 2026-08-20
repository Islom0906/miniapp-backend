import { Model } from 'mongoose';
import { BasketDocument } from './schemas/basket.schema';
import { ProductDocument } from '../product/schemas/product.schema';
export declare class BasketService {
    private readonly basketModel;
    private readonly productModel;
    constructor(basketModel: Model<BasketDocument>, productModel: Model<ProductDocument>);
    getOrCreateBasket(clientId: string, tenantId: string): Promise<BasketDocument>;
    addToBasket(clientId: string, tenantId: string, productId: string, variantId?: string, quantityToAdd?: number): Promise<BasketDocument>;
    updateItemQuantity(clientId: string, tenantId: string, productId: string, variantId: string | undefined, quantity: number): Promise<BasketDocument>;
    removeItem(clientId: string, tenantId: string, productId: string, variantId?: string): Promise<BasketDocument>;
    clearBasket(clientId: string): Promise<void>;
}
