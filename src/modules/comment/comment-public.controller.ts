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
