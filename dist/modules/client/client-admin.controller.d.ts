import { ClientService } from './client.service';
import { BasketService } from '../basket/basket.service';
export declare class ClientAdminController {
    private readonly clientService;
    private readonly basketService;
    constructor(clientService: ClientService, basketService: BasketService);
    getClients(tenantId: string): Promise<(import("mongoose").Document<unknown, {}, import("./schemas/client.schema").Client, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/client.schema").Client & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    getClient(tenantId: string, id: string): Promise<{
        basket: import("../basket/schemas/basket.schema").Basket & {
            _id: import("mongoose").Types.ObjectId;
        } & {
            __v: number;
        };
        tenantId: import("mongoose").Types.ObjectId;
        telegramId?: number;
        phone?: string;
        password?: string;
        fullName?: string;
        address?: string;
        lat?: number;
        lng?: number;
        favorites: import("mongoose").Types.ObjectId[];
        ordersCount: number;
        totalSpent: number;
        isActive?: boolean;
        isBlocked?: boolean;
        resetPasswordOtp?: string;
        resetPasswordOtpExpires?: Date;
        _id: import("mongoose").Types.ObjectId;
        __v: number;
    }>;
    getClientBasket(tenantId: string, id: string): Promise<import("mongoose").Document<unknown, {}, import("../basket/schemas/basket.schema").Basket, {}, import("mongoose").DefaultSchemaOptions> & import("../basket/schemas/basket.schema").Basket & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    toggleBlock(tenantId: string, id: string, isBlocked: boolean): Promise<import("mongoose").Document<unknown, {}, import("./schemas/client.schema").Client, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/client.schema").Client & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
}
