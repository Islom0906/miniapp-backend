import mongoose, { HydratedDocument, Types } from 'mongoose';
export type ClientDocument = HydratedDocument<Client>;
export declare class Client {
    tenantId: Types.ObjectId;
    telegramId?: number;
    phone?: string;
    password?: string;
    fullName?: string;
    address?: string;
    lat?: number;
    lng?: number;
    favorites: Types.ObjectId[];
    ordersCount: number;
    totalSpent: number;
    isActive?: boolean;
    isBlocked?: boolean;
    resetPasswordOtp?: string;
    resetPasswordOtpExpires?: Date;
}
export declare const ClientSchema: mongoose.Schema<Client, mongoose.Model<Client, any, any, any, any, any, Client>, {}, {}, {}, {}, mongoose.DefaultSchemaOptions, Client, mongoose.Document<unknown, {}, Client, {
    id: string;
}, mongoose.DefaultSchemaOptions> & Omit<Client & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & mongoose.HydratedDocumentOverrides<{
    id: string;
}>, {
    tenantId?: mongoose.SchemaDefinitionProperty<Types.ObjectId, Client, mongoose.Document<unknown, {}, Client, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Client & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    telegramId?: mongoose.SchemaDefinitionProperty<number, Client, mongoose.Document<unknown, {}, Client, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Client & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    phone?: mongoose.SchemaDefinitionProperty<string, Client, mongoose.Document<unknown, {}, Client, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Client & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    password?: mongoose.SchemaDefinitionProperty<string, Client, mongoose.Document<unknown, {}, Client, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Client & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    fullName?: mongoose.SchemaDefinitionProperty<string, Client, mongoose.Document<unknown, {}, Client, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Client & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    address?: mongoose.SchemaDefinitionProperty<string, Client, mongoose.Document<unknown, {}, Client, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Client & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    lat?: mongoose.SchemaDefinitionProperty<number, Client, mongoose.Document<unknown, {}, Client, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Client & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    lng?: mongoose.SchemaDefinitionProperty<number, Client, mongoose.Document<unknown, {}, Client, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Client & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    favorites?: mongoose.SchemaDefinitionProperty<Types.ObjectId[], Client, mongoose.Document<unknown, {}, Client, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Client & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    ordersCount?: mongoose.SchemaDefinitionProperty<number, Client, mongoose.Document<unknown, {}, Client, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Client & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    totalSpent?: mongoose.SchemaDefinitionProperty<number, Client, mongoose.Document<unknown, {}, Client, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Client & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    isActive?: mongoose.SchemaDefinitionProperty<boolean, Client, mongoose.Document<unknown, {}, Client, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Client & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    isBlocked?: mongoose.SchemaDefinitionProperty<boolean, Client, mongoose.Document<unknown, {}, Client, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Client & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    resetPasswordOtp?: mongoose.SchemaDefinitionProperty<string, Client, mongoose.Document<unknown, {}, Client, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Client & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    resetPasswordOtpExpires?: mongoose.SchemaDefinitionProperty<Date, Client, mongoose.Document<unknown, {}, Client, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Client & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
}, Client>;
