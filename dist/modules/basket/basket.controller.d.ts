import { BasketService } from './basket.service';
import { AddToBasketDto, UpdateBasketItemDto } from './dto/basket.dto';
export declare class BasketController {
    private readonly basketService;
    constructor(basketService: BasketService);
    getBasket(req: any): Promise<import("mongoose").Document<unknown, {}, import("./schemas/basket.schema").Basket, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/basket.schema").Basket & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    addToBasket(req: any, dto: AddToBasketDto): Promise<import("mongoose").Document<unknown, {}, import("./schemas/basket.schema").Basket, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/basket.schema").Basket & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    updateItemQuantity(req: any, dto: UpdateBasketItemDto): Promise<import("mongoose").Document<unknown, {}, import("./schemas/basket.schema").Basket, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/basket.schema").Basket & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    removeItem(req: any, productId: string, variantId?: string): Promise<import("mongoose").Document<unknown, {}, import("./schemas/basket.schema").Basket, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/basket.schema").Basket & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    clearBasket(req: any): Promise<{
        success: boolean;
        message: string;
    }>;
}
