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

        return this.uploadBuffers(
            media.map((file) => ({
                buffer: file.buffer,
                originalName: file.originalname,
            })),
        );
    }

    /**
     * Persists raw in-memory file buffers to disk and registers File documents in batches.
     */
    async uploadBuffers(
        items: Array<{ buffer: Buffer; originalName: string }>,
    ): Promise<FileDocument[]> {
        if (!items || items.length === 0) {
            return [];
        }

        await ensureDir(`${appRootPath}/medias`);

        const savedFiles: FileDocument[] = [];
        const CHUNK_SIZE = 20;

        for (let i = 0; i < items.length; i += CHUNK_SIZE) {
            const chunk = items.slice(i, i + CHUNK_SIZE);
            const chunkResults = await Promise.all(
                chunk.map(async (item) => {
                    const storedName = this.getUniqueFileName(item.originalName);
                    await writeFile(`${appRootPath}/medias/${storedName}`, item.buffer);

                    return this.fileModel.create({
                        url: `/medias/${storedName}`,
                        name: item.originalName,
                        storedName,
                    });
                }),
            );
            savedFiles.push(...chunkResults);
        }

        return savedFiles;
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
