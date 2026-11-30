export declare class UpdateBannerDto {
    tenantId?: string;
    imageId?: string;
    linkType?: 'product' | 'category';
    linkId?: string;
    title?: string;
    title_ru?: string;
    title_en?: string;
    description?: string;
    description_ru?: string;
    description_en?: string;
    isActive?: boolean;
    displayOrder?: number;
}
