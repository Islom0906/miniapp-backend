import { PartnerService } from './partner.service';
import { CreatePartnerDto, UpdatePartnerDto } from './dto/create-partner.dto';
export declare class PartnerController {
    private readonly partnerService;
    constructor(partnerService: PartnerService);
    create(createPartnerDto: CreatePartnerDto): Promise<import("mongoose").Document<unknown, {}, import("./schemas/partner.schema").Partner, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/partner.schema").Partner & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    findAll(tenantId: string): Promise<(import("mongoose").Document<unknown, {}, import("./schemas/partner.schema").Partner, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/partner.schema").Partner & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    findOne(id: string): Promise<import("mongoose").Document<unknown, {}, import("./schemas/partner.schema").Partner, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/partner.schema").Partner & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    update(id: string, updatePartnerDto: UpdatePartnerDto): Promise<import("mongoose").Document<unknown, {}, import("./schemas/partner.schema").Partner, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/partner.schema").Partner & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    remove(id: string): Promise<void>;
}
