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
exports.PartnerService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const partner_schema_1 = require("./schemas/partner.schema");
let PartnerService = class PartnerService {
    constructor(partnerModel) {
        this.partnerModel = partnerModel;
    }
    async create(createPartnerDto) {
        const { tenantId, image, ...rest } = createPartnerDto;
        if (!mongoose_2.Types.ObjectId.isValid(tenantId)) {
            throw new common_1.BadRequestException('Invalid tenant ID');
        }
        if (!mongoose_2.Types.ObjectId.isValid(image)) {
            throw new common_1.BadRequestException('Invalid image ID');
        }
        const partner = new this.partnerModel({
            ...rest,
            tenantId: new mongoose_2.Types.ObjectId(tenantId),
            image: new mongoose_2.Types.ObjectId(image),
        });
        const saved = await partner.save();
        return saved.populate('image');
    }
    async findAllByTenant(tenantId) {
        if (!mongoose_2.Types.ObjectId.isValid(tenantId)) {
            throw new common_1.BadRequestException('Invalid tenant ID');
        }
        return this.partnerModel.find({ tenantId: new mongoose_2.Types.ObjectId(tenantId), isDeleted: { $ne: true } })
            .populate('image')
            .sort({ createdAt: -1 })
            .exec();
    }
    async findOne(id) {
        if (!mongoose_2.Types.ObjectId.isValid(id)) {
            throw new common_1.BadRequestException('Invalid partner ID');
        }
        const partner = await this.partnerModel.findOne({ _id: id, isDeleted: { $ne: true } })
            .populate('image')
            .exec();
        if (!partner) {
            throw new common_1.NotFoundException(`Partner with ID "${id}" not found`);
        }
        return partner;
    }
    async update(id, updatePartnerDto) {
        if (!mongoose_2.Types.ObjectId.isValid(id)) {
            throw new common_1.BadRequestException('Invalid partner ID');
        }
        const updateData = { ...updatePartnerDto };
        if (updatePartnerDto.image) {
            if (!mongoose_2.Types.ObjectId.isValid(updatePartnerDto.image)) {
                throw new common_1.BadRequestException('Invalid image ID');
            }
            updateData.image = new mongoose_2.Types.ObjectId(updatePartnerDto.image);
        }
        const partner = await this.partnerModel.findOneAndUpdate({ _id: id, isDeleted: { $ne: true } }, { $set: updateData }, { new: true })
            .populate('image')
            .exec();
        if (!partner) {
            throw new common_1.NotFoundException(`Partner with ID "${id}" not found`);
        }
        return partner;
    }
    async remove(id) {
        if (!mongoose_2.Types.ObjectId.isValid(id)) {
            throw new common_1.BadRequestException('Invalid partner ID');
        }
        const result = await this.partnerModel.updateOne({ _id: id, isDeleted: { $ne: true } }, { $set: { isDeleted: true } }).exec();
        if (result.matchedCount === 0) {
            throw new common_1.NotFoundException(`Partner with ID "${id}" not found`);
        }
    }
};
exports.PartnerService = PartnerService;
exports.PartnerService = PartnerService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(partner_schema_1.Partner.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], PartnerService);
//# sourceMappingURL=partner.service.js.map