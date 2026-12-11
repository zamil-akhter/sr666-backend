import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthGuard } from 'src/common/guards/auth.guard';
import { RolesGuard } from 'src/common/guards/role.guard';
import { ResponseHandler } from 'src/common/helpers/response-handler';
import { RewardFeedback, RewardFeedbackSchema } from 'src/schemas/reward-feedback.schema';
import { User, UserSchema } from 'src/schemas/user.schema';
import { AuthModule } from '../auth/auth.module';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: RewardFeedback.name, schema: RewardFeedbackSchema },
    ]),
    AuthModule,
  ],
  controllers: [AdminController],
  providers: [AdminService, ResponseHandler, AuthGuard, RolesGuard],
  exports: [AdminService],
})
export class AdminModule {}
