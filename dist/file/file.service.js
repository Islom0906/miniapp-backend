"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FileService = void 0;
const common_1 = require("@nestjs/common");
const fs_extra_1 = require("fs-extra");
const path = require("path");
const app_root_path_1 = require("app-root-path");
const crypto_1 = require("crypto");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const file_model_1 = require("./file.model");
let FileService = class FileService {
    constructor(fileModel) {
        this.fileModel = fileModel;
    }
    async getMedia() {
        const medias = await this.fileModel.find({ isDeleted: { $ne: true } });
        return medias;
    }
    async uploadFile(media) {
        if (!media || media.length === 0) {
            throw new common_1.BadRequestException('File yuborilmadi');
        }
        return this.uploadBuffers(media.map((file) => ({
            buffer: file.buffer,
            originalName: file.originalname,
        })));
    }
    async uploadBuffers(items) {
        if (!items || items.length === 0) {
            return [];
        }
        await (0, fs_extra_1.ensureDir)(`${app_root_path_1.path}/medias`);
        const savedFiles = [];
        const CHUNK_SIZE = 20;
        for (let i = 0; i < items.length; i += CHUNK_SIZE) {
            const chunk = items.slice(i, i + CHUNK_SIZE);
            const chunkResults = await Promise.all(chunk.map(async (item) => {
                const storedName = this.getUniqueFileName(item.originalName);
                await (0, fs_extra_1.writeFile)(`${app_root_path_1.path}/medias/${storedName}`, item.buffer);
                return this.fileModel.create({
                    url: `/medias/${storedName}`,
                    name: item.originalName,
                    storedName,
                });
            }));
            savedFiles.push(...chunkResults);
        }
        return savedFiles;
    }
    getUniqueFileName(originalName) {
        const ext = path.extname(originalName);
        return `${(0, crypto_1.randomUUID)()}${ext}`;
    }
    async getFileById(id) {
        const file = await this.fileModel.findOne({ _id: id, isDeleted: { $ne: true } });
        if (!file) {
            throw new common_1.BadRequestException('File topilmadi');
        }
        return file;
    }
    async deleteFiles(dto) {
        if (!dto.ids?.length) {
            throw new common_1.BadRequestException('IDs required');
        }
        const medias = await this.fileModel.find({
            _id: { $in: dto.ids },
            isDeleted: { $ne: true }
        });
        if (!medias.length) {
            throw new common_1.BadRequestException('File topilmadi');
        }
        const result = await this.fileModel.updateMany({ _id: { $in: dto.ids }, isDeleted: { $ne: true } }, { $set: { isDeleted: true } });
        return {
            success: true,
            deletedCount: result.modifiedCount,
        };
    }
};
exports.FileService = FileService;
exports.FileService = FileService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(file_model_1.File.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], FileService);
//# sourceMappingURL=file.service.js.map