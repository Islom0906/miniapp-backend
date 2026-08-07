import { Model } from "mongoose";
import { File, FileDocument } from "./file.model";
import { DeleteFilesDto } from "./dto/deleteFiles.dto";
export declare class FileService {
    private fileModel;
    constructor(fileModel: Model<FileDocument>);
    getMedia(): Promise<(import("mongoose").Document<unknown, {}, import("mongoose").Document<unknown, {}, File, {}, import("mongoose").DefaultSchemaOptions> & File & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").Document<unknown, {}, File, {}, import("mongoose").DefaultSchemaOptions> & File & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>)[]>;
    uploadFile(media: Array<Express.Multer.File>): Promise<(import("mongoose").Document<unknown, {}, import("mongoose").Document<unknown, {}, File, {}, import("mongoose").DefaultSchemaOptions> & File & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").Document<unknown, {}, File, {}, import("mongoose").DefaultSchemaOptions> & File & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>)[]>;
    private getUniqueFileName;
    getFileById(id: string): Promise<import("mongoose").Document<unknown, {}, import("mongoose").Document<unknown, {}, File, {}, import("mongoose").DefaultSchemaOptions> & File & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").Document<unknown, {}, File, {}, import("mongoose").DefaultSchemaOptions> & File & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>>;
    deleteFiles(dto: DeleteFilesDto): Promise<{
        success: boolean;
        deletedCount: number;
    }>;
}
