import { PartnerService } from './partner.service';
export declare class PartnerPublicController {
    private readonly partnerService;
    constructor(partnerService: PartnerService);
    findAll(tenantId: string): Promise<(import("mongoose").Document<unknown, {}, import("./schemas/partner.schema").Partner, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/partner.schema").Partner & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
}
