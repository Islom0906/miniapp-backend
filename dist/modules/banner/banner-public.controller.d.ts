import { BannerService } from './banner.service';
export declare class BannerPublicController {
    private readonly bannerService;
    constructor(bannerService: BannerService);
    getActiveBanners(tenantId: string, lang?: string): Promise<any[]>;
}
