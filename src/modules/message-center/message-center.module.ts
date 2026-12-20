import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthGuard } from 'src/common/guards/auth.guard';
import { ResponseHandler } from 'src/common/helpers/response-handler';
import { MessageCenter, MessageCenterSchema } from 'src/schemas/message-center.schema';
import { UserMessageRead, UserMessageReadSchema } from 'src/schemas/user-message-read.schema';
import { AuthModule } from '../auth/auth.module';
import { MessageCenterController } from './message-center.controller';
import { MessageCenterService } from './message-center.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: MessageCenter.name, schema: MessageCenterSchema },
      { name: UserMessageRead.name, schema: UserMessageReadSchema },
    ]),
    AuthModule,
  ],
  controllers: [MessageCenterController],
  providers: [MessageCenterService, ResponseHandler, AuthGuard],
  exports: [MessageCenterService],
})
export class MessageCenterModule {}
