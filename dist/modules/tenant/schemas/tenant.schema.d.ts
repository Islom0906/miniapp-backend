import mongoose, { HydratedDocument, Types } from 'mongoose';
export declare class Advantage {
    icon?: Types.ObjectId;
    title: string;
    text: string;
}
export declare const AdvantageSchema: mongoose.Schema<Advantage, mongoose.Model<Advantage, any, any, any, any, any, Advantage>, {}, {}, {}, {}, mongoose.DefaultSchemaOptions, Advantage, mongoose.Document<unknown, {}, Advantage, {
    id: string;
}, mongoose.DefaultSchemaOptions> & Omit<Advantage & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & mongoose.HydratedDocumentOverrides<{
    id: string;
}>, {
    icon?: mongoose.SchemaDefinitionProperty<Types.ObjectId, Advantage, mongoose.Document<unknown, {}, Advantage, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Advantage & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    title?: mongoose.SchemaDefinitionProperty<string, Advantage, mongoose.Document<unknown, {}, Advantage, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Advantage & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    text?: mongoose.SchemaDefinitionProperty<string, Advantage, mongoose.Document<unknown, {}, Advantage, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Advantage & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
}, Advantage>;
export declare class PosSettings {
    receiptHeader: string;
    receiptFooter: string;
    receiptPaperWidth: 58 | 80;
    allowedPaymentMethods: string[];
    enableBarcodeScanner: boolean;
    enableAutoPrintReceipt: boolean;
}
export declare const PosSettingsSchema: mongoose.Schema<PosSettings, mongoose.Model<PosSettings, any, any, any, any, any, PosSettings>, {}, {}, {}, {}, mongoose.DefaultSchemaOptions, PosSettings, mongoose.Document<unknown, {}, PosSettings, {
    id: string;
}, mongoose.DefaultSchemaOptions> & Omit<PosSettings & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & mongoose.HydratedDocumentOverrides<{
    id: string;
}>, {
    receiptHeader?: mongoose.SchemaDefinitionProperty<string, PosSettings, mongoose.Document<unknown, {}, PosSettings, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<PosSettings & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    receiptFooter?: mongoose.SchemaDefinitionProperty<string, PosSettings, mongoose.Document<unknown, {}, PosSettings, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<PosSettings & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    receiptPaperWidth?: mongoose.SchemaDefinitionProperty<58 | 80, PosSettings, mongoose.Document<unknown, {}, PosSettings, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<PosSettings & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    allowedPaymentMethods?: mongoose.SchemaDefinitionProperty<string[], PosSettings, mongoose.Document<unknown, {}, PosSettings, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<PosSettings & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    enableBarcodeScanner?: mongoose.SchemaDefinitionProperty<boolean, PosSettings, mongoose.Document<unknown, {}, PosSettings, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<PosSettings & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    enableAutoPrintReceipt?: mongoose.SchemaDefinitionProperty<boolean, PosSettings, mongoose.Document<unknown, {}, PosSettings, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<PosSettings & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
}, PosSettings>;
export type TenantDocument = HydratedDocument<Tenant>;
export declare class Tenant {
    name: string;
    salesChannelMode: 'pos_only' | 'online_only' | 'hybrid';
    posSettings?: PosSettings;
    currency: 'USD' | 'UZS';
    logo?: Types.ObjectId;
    ownerId: Types.ObjectId;
    botToken?: string;
    botUsername: string;
    subscriptionStatus: 'ACTIVE' | 'PAUSED' | 'EXPIRED';
    ownerName: string;
    ownerChatId?: number;
    telegramGroupId?: number;
    telegramGroupTitle?: string;
    about?: string;
    advantages?: Advantage[];
    phone?: string;
    instagram?: string;
    telegram?: string;
    facebook?: string;
    tiktok?: string;
    youtube?: string;
    address?: string;
    lat?: number;
    lng?: number;
    modes?: string;
    lightHex?: string;
    darkHex?: string;
    navbars?: string;
    cards?: string;
    catalogs?: string;
    isDeleted?: boolean;
    createdAt?: Date;
    updatedAt?: Date;
}
export declare const TenantSchema: mongoose.Schema<Tenant, mongoose.Model<Tenant, any, any, any, any, any, Tenant>, {}, {}, {}, {}, mongoose.DefaultSchemaOptions, Tenant, mongoose.Document<unknown, {}, Tenant, {
    id: string;
}, mongoose.DefaultSchemaOptions> & Omit<Tenant & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & mongoose.HydratedDocumentOverrides<{
    id: string;
}>, {
    name?: mongoose.SchemaDefinitionProperty<string, Tenant, mongoose.Document<unknown, {}, Tenant, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Tenant & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    salesChannelMode?: mongoose.SchemaDefinitionProperty<"pos_only" | "online_only" | "hybrid", Tenant, mongoose.Document<unknown, {}, Tenant, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Tenant & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    posSettings?: mongoose.SchemaDefinitionProperty<PosSettings, Tenant, mongoose.Document<unknown, {}, Tenant, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Tenant & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    currency?: mongoose.SchemaDefinitionProperty<"USD" | "UZS", Tenant, mongoose.Document<unknown, {}, Tenant, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Tenant & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    logo?: mongoose.SchemaDefinitionProperty<Types.ObjectId, Tenant, mongoose.Document<unknown, {}, Tenant, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Tenant & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    ownerId?: mongoose.SchemaDefinitionProperty<Types.ObjectId, Tenant, mongoose.Document<unknown, {}, Tenant, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Tenant & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    botToken?: mongoose.SchemaDefinitionProperty<string, Tenant, mongoose.Document<unknown, {}, Tenant, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Tenant & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    botUsername?: mongoose.SchemaDefinitionProperty<string, Tenant, mongoose.Document<unknown, {}, Tenant, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Tenant & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    subscriptionStatus?: mongoose.SchemaDefinitionProperty<"ACTIVE" | "PAUSED" | "EXPIRED", Tenant, mongoose.Document<unknown, {}, Tenant, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Tenant & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    ownerName?: mongoose.SchemaDefinitionProperty<string, Tenant, mongoose.Document<unknown, {}, Tenant, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Tenant & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    ownerChatId?: mongoose.SchemaDefinitionProperty<number, Tenant, mongoose.Document<unknown, {}, Tenant, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Tenant & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    telegramGroupId?: mongoose.SchemaDefinitionProperty<number, Tenant, mongoose.Document<unknown, {}, Tenant, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Tenant & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    telegramGroupTitle?: mongoose.SchemaDefinitionProperty<string, Tenant, mongoose.Document<unknown, {}, Tenant, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Tenant & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    about?: mongoose.SchemaDefinitionProperty<string, Tenant, mongoose.Document<unknown, {}, Tenant, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Tenant & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    advantages?: mongoose.SchemaDefinitionProperty<Advantage[], Tenant, mongoose.Document<unknown, {}, Tenant, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Tenant & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    phone?: mongoose.SchemaDefinitionProperty<string, Tenant, mongoose.Document<unknown, {}, Tenant, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Tenant & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    instagram?: mongoose.SchemaDefinitionProperty<string, Tenant, mongoose.Document<unknown, {}, Tenant, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Tenant & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    telegram?: mongoose.SchemaDefinitionProperty<string, Tenant, mongoose.Document<unknown, {}, Tenant, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Tenant & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    facebook?: mongoose.SchemaDefinitionProperty<string, Tenant, mongoose.Document<unknown, {}, Tenant, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Tenant & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    tiktok?: mongoose.SchemaDefinitionProperty<string, Tenant, mongoose.Document<unknown, {}, Tenant, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Tenant & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    youtube?: mongoose.SchemaDefinitionProperty<string, Tenant, mongoose.Document<unknown, {}, Tenant, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Tenant & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    address?: mongoose.SchemaDefinitionProperty<string, Tenant, mongoose.Document<unknown, {}, Tenant, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Tenant & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    lat?: mongoose.SchemaDefinitionProperty<number, Tenant, mongoose.Document<unknown, {}, Tenant, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Tenant & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    lng?: mongoose.SchemaDefinitionProperty<number, Tenant, mongoose.Document<unknown, {}, Tenant, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Tenant & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    modes?: mongoose.SchemaDefinitionProperty<string, Tenant, mongoose.Document<unknown, {}, Tenant, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Tenant & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    lightHex?: mongoose.SchemaDefinitionProperty<string, Tenant, mongoose.Document<unknown, {}, Tenant, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Tenant & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    darkHex?: mongoose.SchemaDefinitionProperty<string, Tenant, mongoose.Document<unknown, {}, Tenant, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Tenant & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    navbars?: mongoose.SchemaDefinitionProperty<string, Tenant, mongoose.Document<unknown, {}, Tenant, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Tenant & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    cards?: mongoose.SchemaDefinitionProperty<string, Tenant, mongoose.Document<unknown, {}, Tenant, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Tenant & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    catalogs?: mongoose.SchemaDefinitionProperty<string, Tenant, mongoose.Document<unknown, {}, Tenant, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Tenant & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    isDeleted?: mongoose.SchemaDefinitionProperty<boolean, Tenant, mongoose.Document<unknown, {}, Tenant, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Tenant & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    createdAt?: mongoose.SchemaDefinitionProperty<Date, Tenant, mongoose.Document<unknown, {}, Tenant, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Tenant & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    updatedAt?: mongoose.SchemaDefinitionProperty<Date, Tenant, mongoose.Document<unknown, {}, Tenant, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Tenant & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
}, Tenant>;
