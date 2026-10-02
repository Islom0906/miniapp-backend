import { ClientService } from './client.service';
import { BasketService } from '../basket/basket.service';
export declare class ClientAdminController {
    private readonly clientService;
    private readonly basketService;
    constructor(clientService: ClientService, basketService: BasketService);
    getClients(tenantId: string): Promise<any[]>;
    getClient(tenantId: string, id: string): Promise<any>;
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
