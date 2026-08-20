import { Document, HydratedDocument, Types } from 'mongoose';
export type SearchStatisticDocument = HydratedDocument<SearchStatistic>;
export declare class SearchStatistic {
    tenantId: Types.ObjectId;
    query: string;
    count: number;
    lastSearchedAt: Date;
    isActive: boolean;
}
export declare const SearchStatisticSchema: import("mongoose").Schema<SearchStatistic, import("mongoose").Model<SearchStatistic, any, any, any, any, any, SearchStatistic>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, SearchStatistic, Document<unknown, {}, SearchStatistic, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<SearchStatistic & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    tenantId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, SearchStatistic, Document<unknown, {}, SearchStatistic, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<SearchStatistic & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>>;
    query?: import("mongoose").SchemaDefinitionProperty<string, SearchStatistic, Document<unknown, {}, SearchStatistic, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<SearchStatistic & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>>;
    count?: import("mongoose").SchemaDefinitionProperty<number, SearchStatistic, Document<unknown, {}, SearchStatistic, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<SearchStatistic & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>>;
    lastSearchedAt?: import("mongoose").SchemaDefinitionProperty<Date, SearchStatistic, Document<unknown, {}, SearchStatistic, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<SearchStatistic & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>>;
    isActive?: import("mongoose").SchemaDefinitionProperty<boolean, SearchStatistic, Document<unknown, {}, SearchStatistic, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<SearchStatistic & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>>;
}, SearchStatistic>;
