import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthGuard } from 'src/common/guards/auth.guard';
import { RolesGuard } from 'src/common/guards/role.guard';
import { ResponseHandler } from 'src/common/helpers/response-handler';
import { Deposit, DepositSchema } from 'src/schemas/deposit.schema';
import { RewardFeedback, RewardFeedbackSchema } from 'src/schemas/reward-feedback.schema';
import { UserSession, UserSessionSchema } from 'src/schemas/user-session.schema';
import { User, UserSchema } from 'src/schemas/user.schema';
import { AuthModule } from '../auth/auth.module';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { UserAnalyticsService } from './user-analytics.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: UserSession.name, schema: UserSessionSchema },
      { name: Deposit.name, schema: DepositSchema },
      { name: RewardFeedback.name, schema: RewardFeedbackSchema },
    ]),
    AuthModule,
  ],
  controllers: [AdminController],
  providers: [AdminService, UserAnalyticsService, ResponseHandler, AuthGuard, RolesGuard],
  exports: [AdminService, UserAnalyticsService],
})
export class AdminModule {}
