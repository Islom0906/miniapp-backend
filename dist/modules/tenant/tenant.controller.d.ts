import { TenantService } from './tenant.service';
import { CreateTenantDto, UpdateTenantDto } from './dto/create-tenant.dto';
import { TelegramService } from '../telegram/telegram.service';
export declare class TenantController {
    private readonly tenantService;
    private readonly telegramService;
    constructor(tenantService: TenantService, telegramService: TelegramService);
    create(createTenantDto: CreateTenantDto): Promise<import("mongoose").Document<unknown, {}, import("./schemas/tenant.schema").Tenant, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/tenant.schema").Tenant & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    findAll(): Promise<(import("mongoose").Document<unknown, {}, import("./schemas/tenant.schema").Tenant, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/tenant.schema").Tenant & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    findOne(id: string): Promise<import("mongoose").Document<unknown, {}, import("./schemas/tenant.schema").Tenant, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/tenant.schema").Tenant & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    update(id: string, updateTenantDto: UpdateTenantDto): Promise<import("mongoose").Document<unknown, {}, import("./schemas/tenant.schema").Tenant, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/tenant.schema").Tenant & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    remove(id: string): Promise<void>;
    validateInitData(id: string, initData: string): Promise<{
        isValid: boolean;
        tenantId: import("mongoose").Types.ObjectId;
        name: string;
    }>;
}
