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
