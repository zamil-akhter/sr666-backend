import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthGuard } from 'src/common/guards/auth.guard';
import { RolesGuard } from 'src/common/guards/role.guard';
import { ResponseHandler } from 'src/common/helpers/response-handler';
import { AuditLog, AuditLogSchema } from 'src/schemas/audit-log.schema';
import { BankAccount, BankAccountSchema } from 'src/schemas/bank-account.schema';
import { Deposit, DepositSchema } from 'src/schemas/deposit.schema';
import { Faq, FaqSchema } from 'src/schemas/faq.schema';
import { FavoriteGame, FavoriteGameSchema } from 'src/schemas/favorite-game.schema';
import { FindUsLink, FindUsLinkSchema } from 'src/schemas/find-us-link.schema';
import { GameBet, GameBetSchema } from 'src/schemas/game-bet.schema';
import { Game, GameSchema } from 'src/schemas/game.schema';
import { MessageCenter, MessageCenterSchema } from 'src/schemas/message-center.schema';
import { OtpVerification, OtpVerificationSchema } from 'src/schemas/otp-verification.schema';
import { PromoClaim, PromoClaimSchema } from 'src/schemas/promo-claim.schema';
import { Promotion, PromotionSchema } from 'src/schemas/promotion.schema';
import { Referral, ReferralSchema } from 'src/schemas/referral.schema';
import { RewardFeedback, RewardFeedbackSchema } from 'src/schemas/reward-feedback.schema';
import { SecurityQuestion, SecurityQuestionSchema } from 'src/schemas/security-question.schema';
import { SecuritySettings, SecuritySettingsSchema } from 'src/schemas/security-settings.schema';
import { SupportChannel, SupportChannelSchema } from 'src/schemas/support-channel.schema';
import { Transaction, TransactionSchema } from 'src/schemas/transaction.schema';
import { UserMessageRead, UserMessageReadSchema } from 'src/schemas/user-message-read.schema';
import { UserSession, UserSessionSchema } from 'src/schemas/user-session.schema';
import { User, UserSchema } from 'src/schemas/user.schema';
import { Wallet, WalletSchema } from 'src/schemas/wallet.schema';
import { Withdrawal, WithdrawalSchema } from 'src/schemas/withdrawal.schema';
import { AuthModule } from '../auth/auth.module';
import { AdminAuditLogService } from './admin-audit-log.service';
import { AdminFaqService } from './admin-faq.service';
import { AdminFindUsService } from './admin-find-us.service';
import { AdminMessageService } from './admin-message.service';
import { AdminSecurityQuestionService } from './admin-security-question.service';
import { AdminSupportChannelService } from './admin-support-channel.service';
import { AdminUserDetailService } from './admin-user-detail.service';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { UserAnalyticsService } from './user-analytics.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: UserSession.name, schema: UserSessionSchema },
      { name: SecurityQuestion.name, schema: SecurityQuestionSchema },
      { name: SecuritySettings.name, schema: SecuritySettingsSchema },
      { name: SupportChannel.name, schema: SupportChannelSchema },
      { name: Wallet.name, schema: WalletSchema },
      { name: Transaction.name, schema: TransactionSchema },
      { name: Deposit.name, schema: DepositSchema },
      { name: Faq.name, schema: FaqSchema },
      { name: Withdrawal.name, schema: WithdrawalSchema },
      { name: BankAccount.name, schema: BankAccountSchema },
      { name: Referral.name, schema: ReferralSchema },
      { name: Game.name, schema: GameSchema },
      { name: GameBet.name, schema: GameBetSchema },
      { name: FavoriteGame.name, schema: FavoriteGameSchema },
      { name: FindUsLink.name, schema: FindUsLinkSchema },
      { name: Promotion.name, schema: PromotionSchema },
      { name: PromoClaim.name, schema: PromoClaimSchema },
      { name: MessageCenter.name, schema: MessageCenterSchema },
      { name: UserMessageRead.name, schema: UserMessageReadSchema },
      { name: RewardFeedback.name, schema: RewardFeedbackSchema },
      { name: AuditLog.name, schema: AuditLogSchema },
      { name: OtpVerification.name, schema: OtpVerificationSchema },
    ]),
    AuthModule,
  ],
  controllers: [AdminController],
  providers: [AdminService, AdminAuditLogService, AdminFaqService, AdminFindUsService, AdminMessageService, AdminSecurityQuestionService, AdminSupportChannelService, AdminUserDetailService, UserAnalyticsService, ResponseHandler, AuthGuard, RolesGuard],
  exports: [AdminService, AdminAuditLogService, AdminFaqService, AdminFindUsService, AdminMessageService, AdminSecurityQuestionService, AdminSupportChannelService, AdminUserDetailService, UserAnalyticsService],
})
export class AdminModule {}
