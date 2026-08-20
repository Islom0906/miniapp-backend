import { BannerService } from './banner.service';
import { CreateBannerDto, UpdateBannerDto, ReorderBannerDto } from './dto';
export declare class BannerController {
    private readonly bannerService;
    constructor(bannerService: BannerService);
    create(createBannerDto: CreateBannerDto): Promise<import("./schemas/banner.schema").Banner>;
    findAll(req: any, tenantId?: string): Promise<any[]>;
    findOne(id: string, req: any, tenantId?: string): Promise<import("./schemas/banner.schema").Banner>;
    update(id: string, updateBannerDto: UpdateBannerDto, req: any, tenantId?: string): Promise<import("./schemas/banner.schema").Banner>;
    remove(id: string, req: any, tenantId?: string): Promise<import("./schemas/banner.schema").Banner>;
    toggleActive(id: string, req: any, tenantId?: string): Promise<import("./schemas/banner.schema").Banner>;
    reorder(id: string, dto: ReorderBannerDto, req: any, tenantId?: string): Promise<import("./schemas/banner.schema").Banner>;
}
