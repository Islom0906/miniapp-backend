import { Model } from 'mongoose';
import { PartnerDocument } from './schemas/partner.schema';
import { CreatePartnerDto, UpdatePartnerDto } from './dto/create-partner.dto';
export declare class PartnerService {
    private readonly partnerModel;
    constructor(partnerModel: Model<PartnerDocument>);
    create(createPartnerDto: CreatePartnerDto): Promise<PartnerDocument>;
    findAllByTenant(tenantId: string): Promise<PartnerDocument[]>;
    findOne(id: string): Promise<PartnerDocument>;
    update(id: string, updatePartnerDto: UpdatePartnerDto): Promise<PartnerDocument>;
    remove(id: string): Promise<void>;
}
