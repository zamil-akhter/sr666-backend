import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ResponseHandler } from 'src/common/helpers/response-handler';
import { SupportChannel, SupportChannelSchema } from 'src/schemas/support-channel.schema';
import { SupportChannelController } from './support-channel.controller';
import { SupportChannelService } from './support-channel.service';

@Module({
  imports: [MongooseModule.forFeature([{ name: SupportChannel.name, schema: SupportChannelSchema }])],
  controllers: [SupportChannelController],
  providers: [SupportChannelService, ResponseHandler],
  exports: [SupportChannelService],
})
export class SupportChannelModule {}
