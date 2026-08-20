import mongoose, { HydratedDocument, Types } from 'mongoose';
export type CounterDocument = HydratedDocument<Counter>;
export declare class Counter {
    _id: Types.ObjectId;
    seq: number;
}
export declare const CounterSchema: mongoose.Schema<Counter, mongoose.Model<Counter, any, any, any, any, any, Counter>, {}, {}, {}, {}, mongoose.DefaultSchemaOptions, Counter, mongoose.Document<unknown, {}, Counter, {
    id: string;
}, mongoose.DefaultSchemaOptions> & Omit<Counter & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, "id"> & mongoose.HydratedDocumentOverrides<{
    id: string;
}>, {
    _id?: mongoose.SchemaDefinitionProperty<Types.ObjectId, Counter, mongoose.Document<unknown, {}, Counter, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Counter & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    seq?: mongoose.SchemaDefinitionProperty<number, Counter, mongoose.Document<unknown, {}, Counter, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Counter & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
}, Counter>;
