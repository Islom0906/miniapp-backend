export declare class CreateBannerDto {
    tenantId?: string;
    imageId: string;
    linkType: 'product' | 'category';
    linkId: string;
    title?: string;
    description?: string;
    isActive?: boolean;
    displayOrder?: number;
}
