export declare class AdvantageDto {
    icon?: string;
    title: string;
    text: string;
}
export declare class CreateTenantDto {
    name: string;
    ownerId: string;
    ownerName: string;
    botToken: string;
    botUsername?: string;
    ownerChatId?: number;
    logo?: string;
    address?: string;
    lat?: number;
    lng?: number;
    currency?: 'USD' | 'UZS';
    salesChannelMode?: 'pos_only' | 'online_only' | 'hybrid';
    modes?: string;
    lightHex?: string;
    darkHex?: string;
    navbars?: string;
    cards?: string;
    catalogs?: string;
}
export declare class CreateTenantWithAdminDto {
    storeName: string;
    ownerName: string;
    email: string;
    username?: string;
    password?: string;
    salesChannelMode?: 'pos_only' | 'online_only' | 'hybrid';
    botToken?: string;
    botUsername?: string;
    ownerChatId?: number;
    phone?: string;
    address?: string;
    lat?: number;
    lng?: number;
    currency?: 'USD' | 'UZS';
    modes?: string;
    lightHex?: string;
    darkHex?: string;
    navbars?: string;
    cards?: string;
    catalogs?: string;
}
export declare class UpdateTenantDto {
    name?: string;
    logo?: string;
    ownerName?: string;
    botToken?: string;
    botUsername?: string;
    ownerChatId?: number;
    telegramGroupId?: number;
    telegramGroupTitle?: string;
    subscriptionStatus?: 'ACTIVE' | 'PAUSED' | 'EXPIRED';
    salesChannelMode?: 'pos_only' | 'online_only' | 'hybrid';
    about?: string;
    advantages?: AdvantageDto[];
    phone?: string;
    instagram?: string;
    telegram?: string;
    facebook?: string;
    tiktok?: string;
    youtube?: string;
    address?: string;
    lat?: number;
    lng?: number;
    currency?: 'USD' | 'UZS';
    modes?: string;
    lightHex?: string;
    darkHex?: string;
    navbars?: string;
    cards?: string;
    catalogs?: string;
}
export declare class UpdateTenantWithAdminDto {
    storeName?: string;
    ownerName?: string;
    email?: string;
    username?: string;
    password?: string;
    salesChannelMode?: 'pos_only' | 'online_only' | 'hybrid';
    botToken?: string;
    botUsername?: string;
    ownerChatId?: number;
    phone?: string;
    address?: string;
    lat?: number;
    lng?: number;
    currency?: 'USD' | 'UZS';
    modes?: string;
    lightHex?: string;
    darkHex?: string;
    navbars?: string;
    cards?: string;
    catalogs?: string;
}
export declare class CreateCurrencyRateDto {
    rate: number;
    tenantId?: string;
}
