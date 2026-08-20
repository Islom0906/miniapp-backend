import { HydratedDocument, Types } from 'mongoose';
export type PartnerDocument = HydratedDocument<Partner>;
export declare class Partner {
    tenantId: Types.ObjectId;
    image: Types.ObjectId;
    name?: string;
    link?: string;
    isDeleted?: boolean;
    createdAt: Date;
    updatedAt: Date;
}
export declare const PartnerSchema: import("mongoose").Schema<Partner, import("mongoose").Model<Partner, any, any, any, any, any, Partner>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Partner, import("mongoose").Document<unknown, {}, Partner, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<Partner & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    tenantId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, Partner, import("mongoose").Document<unknown, {}, Partner, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Partner & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>>;
    image?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, Partner, import("mongoose").Document<unknown, {}, Partner, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Partner & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>>;
    name?: import("mongoose").SchemaDefinitionProperty<string, Partner, import("mongoose").Document<unknown, {}, Partner, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Partner & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>>;
    link?: import("mongoose").SchemaDefinitionProperty<string, Partner, import("mongoose").Document<unknown, {}, Partner, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Partner & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>>;
    isDeleted?: import("mongoose").SchemaDefinitionProperty<boolean, Partner, import("mongoose").Document<unknown, {}, Partner, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Partner & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>>;
    createdAt?: import("mongoose").SchemaDefinitionProperty<Date, Partner, import("mongoose").Document<unknown, {}, Partner, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Partner & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>>;
    updatedAt?: import("mongoose").SchemaDefinitionProperty<Date, Partner, import("mongoose").Document<unknown, {}, Partner, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Partner & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>>;
}, Partner>;
