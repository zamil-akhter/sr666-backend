import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthGuard } from 'src/common/guards/auth.guard';
import { RolesGuard } from 'src/common/guards/role.guard';
import { ResponseHandler } from 'src/common/helpers/response-handler';
import { SecurityQuestion, SecurityQuestionSchema } from 'src/schemas/security-question.schema';
import { SecuritySettings, SecuritySettingsSchema } from 'src/schemas/security-settings.schema';
import { AuthModule } from '../auth/auth.module';
import { SecurityQuestionController } from './security-question.controller';
import { SecurityQuestionService } from './security-question.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: SecurityQuestion.name, schema: SecurityQuestionSchema },
      { name: SecuritySettings.name, schema: SecuritySettingsSchema },
    ]),
    AuthModule,
  ],
  controllers: [SecurityQuestionController],
  providers: [SecurityQuestionService, ResponseHandler, AuthGuard, RolesGuard],
  exports: [SecurityQuestionService],
})
export class SecurityQuestionModule {}
