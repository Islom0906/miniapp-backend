import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Partner, PartnerDocument } from './schemas/partner.schema';
import { CreatePartnerDto, UpdatePartnerDto } from './dto/create-partner.dto';

@Injectable()
export class PartnerService {
  constructor(
    @InjectModel(Partner.name) private readonly partnerModel: Model<PartnerDocument>,
  ) {}

  async create(createPartnerDto: CreatePartnerDto): Promise<PartnerDocument> {
    const { tenantId, image, ...rest } = createPartnerDto;
    
    if (!Types.ObjectId.isValid(tenantId)) {
      throw new BadRequestException('Invalid tenant ID');
    }
    if (!Types.ObjectId.isValid(image)) {
      throw new BadRequestException('Invalid image ID');
    }

    const partner = new this.partnerModel({
      ...rest,
      tenantId: new Types.ObjectId(tenantId),
      image: new Types.ObjectId(image),
    });

    const saved = await partner.save();
    return saved.populate('image');
  }

  async findAllByTenant(tenantId: string): Promise<PartnerDocument[]> {
    if (!Types.ObjectId.isValid(tenantId)) {
      throw new BadRequestException('Invalid tenant ID');
    }
    return this.partnerModel.find({ tenantId: new Types.ObjectId(tenantId), isDeleted: { $ne: true } })
      .populate('image')
      .sort({ createdAt: -1 })
      .exec();
  }

  async findOne(id: string): Promise<PartnerDocument> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid partner ID');
    }
    const partner = await this.partnerModel.findOne({ _id: id, isDeleted: { $ne: true } })
      .populate('image')
      .exec();
    if (!partner) {
      throw new NotFoundException(`Partner with ID "${id}" not found`);
    }
    return partner;
  }

  async update(id: string, updatePartnerDto: UpdatePartnerDto): Promise<PartnerDocument> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid partner ID');
    }

    const updateData: any = { ...updatePartnerDto };
    if (updatePartnerDto.image) {
      if (!Types.ObjectId.isValid(updatePartnerDto.image)) {
        throw new BadRequestException('Invalid image ID');
      }
      updateData.image = new Types.ObjectId(updatePartnerDto.image);
    }

    const partner = await this.partnerModel.findOneAndUpdate(
      { _id: id, isDeleted: { $ne: true } },
      { $set: updateData },
      { new: true },
    )
      .populate('image')
      .exec();

    if (!partner) {
      throw new NotFoundException(`Partner with ID "${id}" not found`);
    }
    return partner;
  }

  async remove(id: string): Promise<void> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid partner ID');
    }
    const result = await this.partnerModel.updateOne(
      { _id: id, isDeleted: { $ne: true } },
      { $set: { isDeleted: true } }
    ).exec();
    if (result.matchedCount === 0) {
      throw new NotFoundException(`Partner with ID "${id}" not found`);
    }
  }
}
