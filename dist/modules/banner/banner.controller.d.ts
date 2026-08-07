import { BannerService } from './banner.service';
import { CreateBannerDto, UpdateBannerDto, ReorderBannerDto } from './dto';
export declare class BannerController {
    private readonly bannerService;
    constructor(bannerService: BannerService);
    create(createBannerDto: CreateBannerDto): Promise<import("./schemas/banner.schema").Banner>;
    findAll(tenantId: string): Promise<any[]>;
    findActive(tenantId: string): Promise<any[]>;
    findOne(id: string, tenantId: string): Promise<import("./schemas/banner.schema").Banner>;
    update(id: string, updateBannerDto: UpdateBannerDto, tenantId: string): Promise<import("./schemas/banner.schema").Banner>;
    remove(id: string, tenantId: string): Promise<import("./schemas/banner.schema").Banner>;
    toggleActive(id: string, tenantId: string): Promise<import("./schemas/banner.schema").Banner>;
    reorder(id: string, dto: ReorderBannerDto, tenantId: string): Promise<import("./schemas/banner.schema").Banner>;
}
