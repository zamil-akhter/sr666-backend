import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ResponseHandler } from 'src/common/helpers/response-handler';
import { Faq, FaqSchema } from 'src/schemas/faq.schema';
import { FaqController } from './faq.controller';
import { FaqService } from './faq.service';

@Module({
  imports: [MongooseModule.forFeature([{ name: Faq.name, schema: FaqSchema }])],
  controllers: [FaqController],
  providers: [FaqService, ResponseHandler],
  exports: [FaqService],
})
export class FaqModule {}
