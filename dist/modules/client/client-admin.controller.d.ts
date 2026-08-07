import { ClientService } from './client.service';
export declare class ClientAdminController {
    private readonly clientService;
    constructor(clientService: ClientService);
    getClients(tenantId: string): Promise<(import("mongoose").Document<unknown, {}, import("./schemas/client.schema").Client, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/client.schema").Client & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    getClient(tenantId: string, id: string): Promise<import("mongoose").Document<unknown, {}, import("./schemas/client.schema").Client, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/client.schema").Client & {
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
