import {BadRequestException, Injectable} from '@nestjs/common';
import {ensureDir, writeFile} from 'fs-extra'
import * as path from 'path';
import {path as appRootPath} from 'app-root-path'
import {randomUUID} from 'crypto';
import {InjectModel} from "@nestjs/mongoose";
import {Model} from "mongoose";
import {File, FileDocument} from "./file.model";
import {DeleteFilesDto} from "./dto/deleteFiles.dto";
import {deleteMedias} from "../utils/deleteFile.utils";

@Injectable()
export class FileService {
    constructor(@InjectModel(File.name) private fileModel: Model<FileDocument>) {
    }

    //get

    async getMedia() {
        const medias = await this.fileModel.find({ isDeleted: { $ne: true } })

        return medias
    }

    //post
    async uploadFile(media: Array<Express.Multer.File>) {
        if (!media || media.length === 0) {
            throw new BadRequestException('File yuborilmadi');
        }

        await ensureDir(`${appRootPath}/medias`);

        const saveFiles = await Promise.all(
            media.map(async (file) => {
                const storedName = this.getUniqueFileName(file.originalname);

                await writeFile(`${appRootPath}/medias/${storedName}`, file.buffer)

                const saveFileDb = await this.fileModel.create({
                    url: `/medias/${storedName}`,
                    name: file.originalname,
                    storedName: storedName
                })

                return saveFileDb
            })
        )

        return saveFiles
    }

    private getUniqueFileName(originalName: string): string {
        const ext = path.extname(originalName);
        return `${randomUUID()}${ext}`;
    }

    async getFileById(id: string) {
        const file = await this.fileModel.findOne({ _id: id, isDeleted: { $ne: true } });
        if (!file) {
            throw new BadRequestException('File topilmadi');
        }
        return file;
    }

    //delete
    async deleteFiles(dto: DeleteFilesDto) {
        if (!dto.ids?.length) {
            throw new BadRequestException('IDs required');
        }

        const medias = await this.fileModel.find({
            _id: {$in: dto.ids},
            isDeleted: { $ne: true }
        });
        if (!medias.length) {
            throw new BadRequestException('File topilmadi');
        }

        // 1️⃣ FS delete is skipped to keep files in server storage as per soft-delete
        // await deleteMedias(medias);

        // 2️⃣ DB soft-delete
        const result = await this.fileModel.updateMany(
            { _id: {$in: dto.ids}, isDeleted: { $ne: true } },
            { $set: { isDeleted: true } }
        );

        return {
            success: true,
            deletedCount: result.modifiedCount,
        };
    }


}
