import mongoose, { HydratedDocument, Types } from 'mongoose';
export type BasketDocument = HydratedDocument<Basket>;
export declare class BasketItem {
    productId: Types.ObjectId;
    variantId?: Types.ObjectId;
    quantity: number;
}
export declare class Basket {
    tenantId: Types.ObjectId;
    clientId: Types.ObjectId;
    items: BasketItem[];
}
export declare const BasketSchema: mongoose.Schema<Basket, mongoose.Model<Basket, any, any, any, any, any, Basket>, {}, {}, {}, {}, mongoose.DefaultSchemaOptions, Basket, mongoose.Document<unknown, {}, Basket, {
    id: string;
}, mongoose.DefaultSchemaOptions> & Omit<Basket & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & mongoose.HydratedDocumentOverrides<{
    id: string;
}>, {
    tenantId?: mongoose.SchemaDefinitionProperty<Types.ObjectId, Basket, mongoose.Document<unknown, {}, Basket, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Basket & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    clientId?: mongoose.SchemaDefinitionProperty<Types.ObjectId, Basket, mongoose.Document<unknown, {}, Basket, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Basket & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    items?: mongoose.SchemaDefinitionProperty<BasketItem[], Basket, mongoose.Document<unknown, {}, Basket, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Basket & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
}, Basket>;
