import { HydratedDocument } from 'mongoose';
export type FileDocument = HydratedDocument<File>;
export declare class File {
    url: string;
    name: string;
    storedName: string;
    isDeleted?: boolean;
}
export declare const FileSchema: import("mongoose").Schema<File, import("mongoose").Model<File, any, any, any, any, any, File>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, File, import("mongoose").Document<unknown, {}, File, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<File & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    url?: import("mongoose").SchemaDefinitionProperty<string, File, import("mongoose").Document<unknown, {}, File, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<File & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>>;
    name?: import("mongoose").SchemaDefinitionProperty<string, File, import("mongoose").Document<unknown, {}, File, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<File & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>>;
    storedName?: import("mongoose").SchemaDefinitionProperty<string, File, import("mongoose").Document<unknown, {}, File, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<File & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>>;
    isDeleted?: import("mongoose").SchemaDefinitionProperty<boolean, File, import("mongoose").Document<unknown, {}, File, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<File & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>>;
}, File>;
