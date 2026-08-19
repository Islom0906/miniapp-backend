import mongoose, { HydratedDocument, Types } from 'mongoose';
export type CurrencyRateDocument = HydratedDocument<CurrencyRate>;
export declare class CurrencyRate {
    tenantId: Types.ObjectId;
    rate: number;
    createdAt?: Date;
}
export declare const CurrencyRateSchema: mongoose.Schema<CurrencyRate, mongoose.Model<CurrencyRate, any, any, any, any, any, CurrencyRate>, {}, {}, {}, {}, mongoose.DefaultSchemaOptions, CurrencyRate, mongoose.Document<unknown, {}, CurrencyRate, {
    id: string;
}, mongoose.DefaultSchemaOptions> & Omit<CurrencyRate & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & mongoose.HydratedDocumentOverrides<{
    id: string;
}>, {
    tenantId?: mongoose.SchemaDefinitionProperty<Types.ObjectId, CurrencyRate, mongoose.Document<unknown, {}, CurrencyRate, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<CurrencyRate & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    rate?: mongoose.SchemaDefinitionProperty<number, CurrencyRate, mongoose.Document<unknown, {}, CurrencyRate, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<CurrencyRate & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    createdAt?: mongoose.SchemaDefinitionProperty<Date, CurrencyRate, mongoose.Document<unknown, {}, CurrencyRate, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<CurrencyRate & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
}, CurrencyRate>;
