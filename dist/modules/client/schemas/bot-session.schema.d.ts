import mongoose, { HydratedDocument, Types } from 'mongoose';
export type BotSessionDocument = HydratedDocument<BotSession>;
export declare class BotSession {
    telegramId: number;
    tenantId: Types.ObjectId;
    status: string;
    expiresAt: Date;
}
export declare const BotSessionSchema: mongoose.Schema<BotSession, mongoose.Model<BotSession, any, any, any, any, any, BotSession>, {}, {}, {}, {}, mongoose.DefaultSchemaOptions, BotSession, mongoose.Document<unknown, {}, BotSession, {
    id: string;
}, mongoose.DefaultSchemaOptions> & Omit<BotSession & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & mongoose.HydratedDocumentOverrides<{
    id: string;
}>, {
    telegramId?: mongoose.SchemaDefinitionProperty<number, BotSession, mongoose.Document<unknown, {}, BotSession, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<BotSession & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    tenantId?: mongoose.SchemaDefinitionProperty<Types.ObjectId, BotSession, mongoose.Document<unknown, {}, BotSession, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<BotSession & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    status?: mongoose.SchemaDefinitionProperty<string, BotSession, mongoose.Document<unknown, {}, BotSession, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<BotSession & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    expiresAt?: mongoose.SchemaDefinitionProperty<Date, BotSession, mongoose.Document<unknown, {}, BotSession, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<BotSession & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
}, BotSession>;
