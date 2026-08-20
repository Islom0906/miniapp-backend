import { FileService } from "./file.service";
import { DeleteFilesDto } from "./dto/deleteFiles.dto";
export declare class FileController {
    private readonly fileService;
    constructor(fileService: FileService);
    getMedia(): Promise<(import("mongoose").Document<unknown, {}, import("mongoose").Document<unknown, {}, import("./file.model").File, {}, import("mongoose").DefaultSchemaOptions> & import("./file.model").File & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").Document<unknown, {}, import("./file.model").File, {}, import("mongoose").DefaultSchemaOptions> & import("./file.model").File & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>)[]>;
    uploadFile(media: Array<Express.Multer.File>): Promise<(import("mongoose").Document<unknown, {}, import("mongoose").Document<unknown, {}, import("./file.model").File, {}, import("mongoose").DefaultSchemaOptions> & import("./file.model").File & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").Document<unknown, {}, import("./file.model").File, {}, import("mongoose").DefaultSchemaOptions> & import("./file.model").File & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>)[]>;
    deleteFiles(dto: DeleteFilesDto): Promise<{
        success: boolean;
        deletedCount: number;
    }>;
}
