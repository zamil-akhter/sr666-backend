import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ResponseHandler } from 'src/common/helpers/response-handler';
import { FindUsLink, FindUsLinkSchema } from 'src/schemas/find-us-link.schema';
import { FindUsController } from './find-us.controller';
import { FindUsService } from './find-us.service';

@Module({
  imports: [MongooseModule.forFeature([{ name: FindUsLink.name, schema: FindUsLinkSchema }])],
  controllers: [FindUsController],
  providers: [FindUsService, ResponseHandler],
  exports: [FindUsService],
})
export class FindUsModule {}
