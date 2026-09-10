import mongoose, { HydratedDocument, Types } from 'mongoose';
export type ClientSubscriptionDocument = HydratedDocument<ClientSubscription>;
export declare class ClientSubscription {
    tenantId: Types.ObjectId;
    clientId: Types.ObjectId;
    categories: Types.ObjectId[];
    minPrice?: number;
    maxPrice?: number;
    attributes: Map<string, string[]>;
    isActive: boolean;
}
export declare const ClientSubscriptionSchema: mongoose.Schema<ClientSubscription, mongoose.Model<ClientSubscription, any, any, any, any, any, ClientSubscription>, {}, {}, {}, {}, mongoose.DefaultSchemaOptions, ClientSubscription, mongoose.Document<unknown, {}, ClientSubscription, {
    id: string;
}, mongoose.DefaultSchemaOptions> & Omit<ClientSubscription & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & mongoose.HydratedDocumentOverrides<{
    id: string;
}>, {
    tenantId?: mongoose.SchemaDefinitionProperty<Types.ObjectId, ClientSubscription, mongoose.Document<unknown, {}, ClientSubscription, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<ClientSubscription & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    clientId?: mongoose.SchemaDefinitionProperty<Types.ObjectId, ClientSubscription, mongoose.Document<unknown, {}, ClientSubscription, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<ClientSubscription & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    categories?: mongoose.SchemaDefinitionProperty<Types.ObjectId[], ClientSubscription, mongoose.Document<unknown, {}, ClientSubscription, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<ClientSubscription & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    minPrice?: mongoose.SchemaDefinitionProperty<number, ClientSubscription, mongoose.Document<unknown, {}, ClientSubscription, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<ClientSubscription & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    maxPrice?: mongoose.SchemaDefinitionProperty<number, ClientSubscription, mongoose.Document<unknown, {}, ClientSubscription, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<ClientSubscription & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    attributes?: mongoose.SchemaDefinitionProperty<Map<string, string[]>, ClientSubscription, mongoose.Document<unknown, {}, ClientSubscription, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<ClientSubscription & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    isActive?: mongoose.SchemaDefinitionProperty<boolean, ClientSubscription, mongoose.Document<unknown, {}, ClientSubscription, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<ClientSubscription & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
}, ClientSubscription>;
