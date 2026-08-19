# Mahsulotlarga Comment (Sharh) Yozish Tizimi Rejasi (Yakuniy Yangilanish)

Mazkur reja doirasida foydalanuvchilar (Mijozlar) mahsulotlarga izoh qoldirishlari, baho (rating) berishlari hamda do'kon administratorlari (Tenant Admin) ularni tahrirlashi va nazorat qilishi uchun zarur bo'lgan back-end arxitekturasi ishlab chiqiladi.

Ushbu tahrirda **rasm yuklash (multiple images up to 5MB, jpeg/png/webp/gif format), isVerifiedBuyer filtri, paginatsiya** hamda **miniapp-admin** integratsiya rejasi qo'shildi.

---

## 1. Goal Description (Maqsad)
Tizimda quyidagi imkoniyatlar yaratiladi:
- **Mijozlar uchun (Storefront):** Mahsulotga baho (rating: 1-5), yozma izoh qoldirish va **rasmlar yuklash**.
- **Fayl cheklovlari:** Faqat rasm formatlari (jpeg, jpg, png, webp, gif), maksimal hajmi **5MB** va bir vaqtning o'zida ko'pi bilan 5 ta rasm yuklash.
- **Filtrlash va Paginatsiya:** Sharhlarni `isVerifiedBuyer` (sotib olgan xaridor) bo'yicha filtrlash va paginatsiya orqali qismlab olish.
- **Adminlar uchun (miniapp-admin):** Do'kondagi barcha sharhlarni boshqarish (tasdiqlash/rad etish, o'chirish, filtrlash).
- **Kesh va samaradorlik:** `Product` modelida `rating` va `reviewsCount` saqlanib, sharhlar o'zgarganda avtomatik yangilanadi.

---

## Proposed Changes

### 1. Product Schema Yangilanishi
#### [MODIFY] `src/modules/product/schemas/product.schema.ts`
Mahsulot modeliga o'rtacha reyting va sharhlar sonini saqlovchi maydonlar qo'shiladi:
```typescript
  @Prop({ default: 0, index: true })
  rating?: number;

  @Prop({ default: 0, index: true })
  reviewsCount?: number;
```

---

### 2. Comment Modulini Yaratish

#### [NEW] `src/modules/comment/schemas/comment.schema.ts`
Rasm havolalarini saqlash uchun `imageIds` maydoni qo'shilgan sharh sxemasi:
```typescript
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type CommentDocument = HydratedDocument<Comment>;

@Schema({
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: (doc, ret: any) => {
      ret.id = ret._id ? ret._id.toString() : '';
      delete ret.__v;
      return ret;
    },
  },
  toObject: { virtuals: true },
})
export class Comment {
  @Prop({ type: Types.ObjectId, ref: 'Tenant', required: true, index: true })
  tenantId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Product', required: true, index: true })
  productId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Client', required: true, index: true })
  clientId: Types.ObjectId;

  @Prop({ required: true })
  text: string;

  @Prop({ required: true, min: 1, max: 5 })
  rating: number;

  @Prop({ type: Boolean, default: true, index: true }) // Dastlabki holatda tasdiqlangan
  isApproved?: boolean;

  @Prop({ type: Boolean, default: false, index: true }) // Xaridorligi
  isVerifiedBuyer?: boolean;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'File' }], default: [] }) // Yuklangan rasmlar
  imageIds?: Types.ObjectId[];
}

export const CommentSchema = SchemaFactory.createForClass(Comment);

CommentSchema.index({ productId: 1, isApproved: 1, isVerifiedBuyer: 1, createdAt: -1 });
CommentSchema.index({ tenantId: 1, createdAt: -1 });
```

#### [NEW] `src/modules/comment/dto/create-comment.dto.ts`
```typescript
import { IsString, IsNotEmpty, IsNumber, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateCommentDto {
  @ApiProperty({ description: 'Mahsulot ID', example: '60d0fe4f5311236168a109ca' })
  @IsString()
  @IsNotEmpty()
  productId: string;

  @ApiProperty({ description: 'Sharh matni', example: 'Ajoyib mahsulot, tavsiya qilaman!' })
  @IsString()
  @IsNotEmpty()
  text: string;

  @ApiProperty({ description: 'Baho (1 dan 5 gacha)', example: 5 })
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(5)
  rating: number;
}
```

#### [NEW] `src/modules/comment/dto/toggle-approval.dto.ts`
```typescript
import { IsBoolean, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ToggleApprovalDto {
  @ApiProperty({ description: 'Tasdiqlanganlik holati', example: true })
  @IsBoolean()
  @IsNotEmpty()
  isApproved: boolean;
}
```

#### [NEW] `src/modules/comment/comment.service.ts`
Fayl yuklash va filtrlash logikalari integratsiyasi:
```typescript
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Comment, CommentDocument } from './schemas/comment.schema';
import { Product, ProductDocument } from '../product/schemas/product.schema';
import { Order, OrderDocument, OrderStatus } from '../order/schemas/order.schema';
import { FileService } from '../../file/file.service';
import { CreateCommentDto } from './dto/create-comment.dto';

@Injectable()
export class CommentService {
  constructor(
    @InjectModel(Comment.name) private readonly commentModel: Model<CommentDocument>,
    @InjectModel(Product.name) private readonly productModel: Model<ProductDocument>,
    @InjectModel(Order.name) private readonly orderModel: Model<OrderDocument>,
    private readonly fileService: FileService,
  ) {}

  async create(
    clientId: string,
    tenantId: string,
    dto: CreateCommentDto,
    images?: Array<Express.Multer.File>,
  ): Promise<Comment> {
    const product = await this.productModel.findOne({
      _id: dto.productId,
      tenantId: new Types.ObjectId(tenantId),
      isDeleted: { $ne: true },
    });

    if (!product) {
      throw new NotFoundException("Mahsulot topilmadi");
    }

    const deliveredOrder = await this.orderModel.findOne({
      clientId: new Types.ObjectId(clientId),
      tenantId: new Types.ObjectId(tenantId),
      'items.productId': new Types.ObjectId(dto.productId),
      status: { $in: [OrderStatus.DELIVERED, OrderStatus.COMPLETED] },
      isDeleted: { $ne: true },
    });

    const isVerifiedBuyer = !!deliveredOrder;

    let imageIds: Types.ObjectId[] = [];
    if (images && images.length > 0) {
      const savedFiles = await this.fileService.uploadFile(images);
      imageIds = savedFiles.map(f => f._id as Types.ObjectId);
    }

    const comment = await this.commentModel.create({
      tenantId: new Types.ObjectId(tenantId),
      productId: new Types.ObjectId(dto.productId),
      clientId: new Types.ObjectId(clientId),
      text: dto.text,
      rating: dto.rating,
      isVerifiedBuyer,
      imageIds,
    });

    await this.updateProductRating(dto.productId);

    return comment;
  }

  async findByProduct(productId: string, page = 1, limit = 10, isVerifiedBuyer?: boolean) {
    const skip = (page - 1) * limit;
    const query: any = {
      productId: new Types.ObjectId(productId),
      isApproved: true,
    };

    if (isVerifiedBuyer !== undefined) {
      query.isVerifiedBuyer = isVerifiedBuyer;
    }

    const [comments, total] = await Promise.all([
      this.commentModel
        .find(query)
        .populate('clientId', 'fullName')
        .populate('imageIds')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.commentModel.countDocuments(query),
    ]);

    return {
      data: comments,
      total,
      page,
      limit,
    };
  }

  async findAllByTenant(tenantId: string, page = 1, limit = 10, productId?: string, isVerifiedBuyer?: boolean) {
    const skip = (page - 1) * limit;
    const query: any = { tenantId: new Types.ObjectId(tenantId) };
    if (productId) {
      query.productId = new Types.ObjectId(productId);
    }
    if (isVerifiedBuyer !== undefined) {
      query.isVerifiedBuyer = isVerifiedBuyer;
    }

    const [comments, total] = await Promise.all([
      this.commentModel
        .find(query)
        .populate('clientId', 'fullName phone')
        .populate('productId', 'title')
        .populate('imageIds')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.commentModel.countDocuments(query),
    ]);

    return {
      data: comments,
      total,
      page,
      limit,
    };
  }

  async toggleApproval(commentId: string, tenantId: string, isApproved: boolean): Promise<Comment> {
    const comment = await this.commentModel.findOne({
      _id: commentId,
      tenantId: new Types.ObjectId(tenantId),
    });

    if (!comment) {
      throw new NotFoundException("Sharh topilmadi");
    }

    comment.isApproved = isApproved;
    await comment.save();

    await this.updateProductRating(comment.productId.toString());

    return comment;
  }

  async remove(commentId: string, tenantId: string): Promise<{ success: boolean }> {
    const comment = await this.commentModel.findOneAndDelete({
      _id: commentId,
      tenantId: new Types.ObjectId(tenantId),
    });

    if (!comment) {
      throw new NotFoundException("Sharh topilmadi");
    }

    await this.updateProductRating(comment.productId.toString());

    return { success: true };
  }

  private async updateProductRating(productId: string): Promise<void> {
    const result = await this.commentModel.aggregate([
      { $match: { productId: new Types.ObjectId(productId), isApproved: true } },
      {
        $group: {
          _id: '$productId',
          averageRating: { $avg: '$rating' },
          reviewsCount: { $sum: 1 },
        },
      },
    ]);

    if (result.length > 0) {
      const { averageRating, reviewsCount } = result[0];
      const roundedRating = Math.round(averageRating * 10) / 10;
      await this.productModel.findByIdAndUpdate(productId, {
        rating: roundedRating,
        reviewsCount: reviewsCount,
      });
    } else {
      await this.productModel.findByIdAndUpdate(productId, {
        rating: 0,
        reviewsCount: 0,
      });
    }
  }
}
```

#### [NEW] `src/modules/comment/comment-public.controller.ts`
Multer interceptor va cheklovlar:
```typescript
import { Controller, Get, Post, Body, Query, UseGuards, Req, UseInterceptors, UploadedFiles, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { FilesInterceptor } from '@nestjs/platform-express';
import { CommentService } from './comment.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { ClientJwtAuthGuard } from '../../auth/guards/client-jwt.guard';

@ApiTags('Storefront - Comments')
@Controller('v1/store/comments')
export class CommentPublicController {
  constructor(private readonly commentService: CommentService) {}

  @Post()
  @ApiBearerAuth()
  @UseGuards(ClientJwtAuthGuard)
  @UseInterceptors(FilesInterceptor('images', 5, {
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
    fileFilter: (req, file, callback) => {
      if (!file.mimetype.match(/\/(jpg|jpeg|png|webp|gif)$/)) {
        return callback(new BadRequestException('Faqat rasm fayllari ruxsat etiladi (jpg, jpeg, png, webp, gif)'), false);
      }
      callback(null, true);
    }
  }))
  @ApiOperation({ summary: 'Mahsulotga sharh yozish (Rasm yuklash bilan)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        productId: { type: 'string' },
        text: { type: 'string' },
        rating: { type: 'number' },
        images: {
          type: 'array',
          items: { type: 'string', format: 'binary' }
        }
      },
      required: ['productId', 'text', 'rating']
    }
  })
  async create(
    @Req() req: any,
    @Body() dto: CreateCommentDto,
    @UploadedFiles() images?: Array<Express.Multer.File>
  ) {
    const clientId = req.user._id.toString();
    const tenantId = req.user.tenantId.toString();
    return this.commentService.create(clientId, tenantId, dto, images);
  }

  @Get()
  @ApiOperation({ summary: 'Mahsulot sharhlarini olish' })
  @ApiQuery({ name: 'productId', required: true })
  @ApiQuery({ name: 'isVerifiedBuyer', required: false, type: Boolean })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  async findByProduct(
    @Query('productId') productId: string,
    @Query('isVerifiedBuyer') isVerifiedBuyer?: boolean,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.commentService.findByProduct(
      productId,
      page ? Number(page) : 1,
      limit ? Number(limit) : 10,
      isVerifiedBuyer,
    );
  }
}
```

#### [NEW] `src/modules/comment/comment.controller.ts`
```typescript
import { Controller, Get, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { CommentService } from './comment.service';
import { ToggleApprovalDto } from './dto/toggle-approval.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { TenantScopeGuard } from '../../auth/guards/tenant-scope.guard';
import { Roles } from '../../auth/decorators/roles.decorator';

@ApiTags('Comments - Tenant Admin')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard, TenantScopeGuard)
@Roles('TENANT_ADMIN')
@Controller('tenant-admin/comments')
export class CommentController {
  constructor(private readonly commentService: CommentService) {}

  @Get()
  @ApiOperation({ summary: 'Doʻkondagi barcha sharhlarni olish' })
  @ApiQuery({ name: 'tenantId', required: true })
  @ApiQuery({ name: 'productId', required: false })
  @ApiQuery({ name: 'isVerifiedBuyer', required: false, type: Boolean })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  async findAll(
    @Query('tenantId') tenantId: string,
    @Query('productId') productId?: string,
    @Query('isVerifiedBuyer') isVerifiedBuyer?: boolean,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.commentService.findAllByTenant(
      tenantId,
      page ? Number(page) : 1,
      limit ? Number(limit) : 10,
      productId,
      isVerifiedBuyer,
    );
  }

  @Patch(':id/approve')
  @ApiOperation({ summary: 'Sharhni tasdiqlash yoki yashirish' })
  @ApiQuery({ name: 'tenantId', required: true })
  async toggleApproval(
    @Param('id') id: string,
    @Query('tenantId') tenantId: string,
    @Body() dto: ToggleApprovalDto,
  ) {
    return this.commentService.toggleApproval(id, tenantId, dto.isApproved);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Sharhni butunlay oʻchirib yuborish' })
  @ApiQuery({ name: 'tenantId', required: true })
  async remove(@Param('id') id: string, @Query('tenantId') tenantId: string) {
    return this.commentService.remove(id, tenantId);
  }
}
```

#### [NEW] `src/modules/comment/comment.module.ts`
```typescript
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Comment, CommentSchema } from './schemas/comment.schema';
import { CommentService } from './comment.service';
import { CommentPublicController } from './comment-public.controller';
import { CommentController } from './comment.controller';
import { ProductModule } from '../product/product.module';
import { Client, ClientSchema } from '../client/schemas/client.schema';
import { Order, OrderSchema } from '../order/schemas/order.schema';
import { FileModule } from '../../file/file.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Comment.name, schema: CommentSchema },
      { name: Client.name, schema: ClientSchema },
      { name: Order.name, schema: OrderSchema },
    ]),
    ProductModule,
    FileModule,
  ],
  controllers: [CommentPublicController, CommentController],
  providers: [CommentService],
  exports: [CommentService, MongooseModule],
})
export class CommentModule {}
```

---

### 3. Ilovaga Modulni Qo'shish
#### [MODIFY] `src/app.module.ts`
```typescript
import { CommentModule } from './modules/comment/comment.module';

// imports qismiga CommentModule qo'shiladi.
```

---

## 3. miniapp-admin integratsiya rejasi (Frontend)
Admin panelda sharhlarni boshqarish interfeysini qurish uchun frontend tomoni quyidagi API’lardan foydalanadi:

### A. Sharhlar ro'yxatini chiqarish
- **URL:** `GET /tenant-admin/comments?page=1&limit=10&isVerifiedBuyer=true`
- **Headers:** `Authorization: Bearer <Admin_Token>`
- **Javob formati (Response JSON):**
```json
{
  "data": [
    {
      "id": "64e1c2a6...",
      "text": "Mahsulot sifati judayam zo'r!",
      "rating": 5,
      "isApproved": true,
      "isVerifiedBuyer": true,
      "imageIds": [
        {
          "id": "64e1c2a9...",
          "url": "/medias/filename.jpg",
          "name": "photo.jpg"
        }
      ],
      "createdAt": "2026-08-19T14:13:00Z",
      "clientId": {
        "id": "64d0fe4f...",
        "fullName": "Ismoil Xasanov",
        "phone": "+998901234567"
      },
      "productId": {
        "id": "64d0fe4f...",
        "title": "iPhone 15 Pro Max"
      }
    }
  ],
  "total": 1,
  "page": 1,
  "limit": 10
}
```

### B. Sharhni tasdiqlash yoki yashirish (Toggle Status)
- **URL:** `PATCH /tenant-admin/comments/:id/approve`
- **Headers:** `Authorization: Bearer <Admin_Token>`
- **Request Body:**
```json
{
  "isApproved": false
}
```

### C. Sharhni o'chirish
- **URL:** `DELETE /tenant-admin/comments/:id`
- **Headers:** `Authorization: Bearer <Admin_Token>`

---

## Verification Plan (Tekshirish rejasi)

### Automated Tests
O'zgarishlar kiritilgandan so'ng loyihani build qilib ko'rish kerak:
```bash
npm run build
```

### Manual Verification (Qo'lda tekshirish)
1. **Rasm yuklash formatini tekshirish:**
   `.txt` yoki `.pdf` formatdagi fayl yuklaganda xatolik qaytishi va faqat `.jpg`/`.png` formatdagi fayllar muvaffaqiyatli saqlanishi.
2. **Fayl o'lchami cheklovini tekshirish:**
   `6MB` hajmli fayl yuklab ko'riladi, kutilganidek multer xatolik qaytarishi kerak.
3. **Paginatsiya va filtrlarni tekshirish:**
   `isVerifiedBuyer=true` yoki `isVerifiedBuyer=false` parametrlari bilan o'tgan buyurtmalarni filtrlash ishlashini tekshirish.
