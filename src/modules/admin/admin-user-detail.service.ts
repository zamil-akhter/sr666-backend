import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import type { Model } from 'mongoose';
import { CurrencyEnum, DisplayNamePreferenceEnum, FeedbackStatusEnum, ThemePreferenceEnum } from 'src/common/helpers/enum';
import { messages } from 'src/common/helpers/messages';
import type { SafeUserResponse, ServiceResponse } from 'src/modules/auth/auth.service';
import { AuditLog } from 'src/schemas/audit-log.schema';
import type { AuditLogDocument } from 'src/schemas/audit-log.schema';
import { BankAccount } from 'src/schemas/bank-account.schema';
import type { BankAccountDocument } from 'src/schemas/bank-account.schema';
import { Deposit } from 'src/schemas/deposit.schema';
import type { DepositDocument } from 'src/schemas/deposit.schema';
import { FavoriteGame } from 'src/schemas/favorite-game.schema';
import type { FavoriteGameDocument } from 'src/schemas/favorite-game.schema';
import { GameBet } from 'src/schemas/game-bet.schema';
import type { GameBetDocument } from 'src/schemas/game-bet.schema';
import { OtpVerification } from 'src/schemas/otp-verification.schema';
import type { OtpVerificationDocument } from 'src/schemas/otp-verification.schema';
import { PromoClaim } from 'src/schemas/promo-claim.schema';
import type { PromoClaimDocument } from 'src/schemas/promo-claim.schema';
import { Referral } from 'src/schemas/referral.schema';
import type { ReferralDocument } from 'src/schemas/referral.schema';
import { RewardFeedback } from 'src/schemas/reward-feedback.schema';
import type { RewardFeedbackDocument } from 'src/schemas/reward-feedback.schema';
import { SecuritySettings } from 'src/schemas/security-settings.schema';
import type { SecuritySettingsDocument } from 'src/schemas/security-settings.schema';
import { Transaction } from 'src/schemas/transaction.schema';
import type { TransactionDocument } from 'src/schemas/transaction.schema';
import { UserMessage } from 'src/schemas/user-message.schema';
import type { UserMessageDocument } from 'src/schemas/user-message.schema';
import { UserSession } from 'src/schemas/user-session.schema';
import type { UserSessionDocument } from 'src/schemas/user-session.schema';
import { User } from 'src/schemas/user.schema';
import type { UserDocument } from 'src/schemas/user.schema';
import { Wallet } from 'src/schemas/wallet.schema';
import type { WalletDocument } from 'src/schemas/wallet.schema';
import { Withdrawal } from 'src/schemas/withdrawal.schema';
import type { WithdrawalDocument } from 'src/schemas/withdrawal.schema';

export interface AdminUserSessionSummary {
  id: string;
  deviceId?: string;
  clientName?: string;
  clientVersion?: string;
  deviceType: string;
  deviceBrand?: string;
  deviceModel?: string;
  browserName?: string;
  browserVersion?: string;
  browserEngine?: string;
  operatingSystem?: string;
  osVersion?: string;
  userAgent?: string;
  screenResolution?: string;
  language?: string;
  timezone?: string;
  connectionType?: string;
  ipAddress?: string;
  country?: string;
  countryCode?: string;
  state?: string;
  city?: string;
  region?: string;
  latitude?: number;
  longitude?: number;
  loginAt: string | Date;
  lastActiveAt: string | Date;
  expiresAt: string | Date;
  revokedAt?: Date;
  revokeReason?: string;
  isActive: boolean;
}

export interface AdminUserSecuritySummary {
  isWithdrawalPasswordSet: boolean;
  totpEnabled: boolean;
  hasSecurityQuestion: boolean;
  securityQuestionText?: string;
  failedLoginAttempts: number;
  lockedUntil?: Date | null;
  passwordChangedAt?: Date;
  withdrawalPasswordChangedAt?: Date;
  googleLinked: boolean;
  notOnlyWalletLinked: boolean;
}

export interface AdminUserWalletSummary {
  currency: CurrencyEnum;
  availableBalance: string;
  bonusBalance: string;
  lockedBalance: string;
  wageringRequired: string;
  wageringCompleted: string;
  totalDeposited: string;
  totalWithdrawn: string;
  totalBonusClaimed: string;
}

export interface AdminUserRecentFeedback {
  id: string;
  type: string;
  content: string;
  attachments: RewardFeedbackDocument['attachments'];
  status: FeedbackStatusEnum;
  rewardAmount: string;
  isRewardClaimed: boolean;
  adminNote?: string;
  createdAt?: Date;
}

export interface AdminUserDepositItem {
  id: string;
  orderNo: string;
  amount: string;
  bonusAmount: string;
  paymentMethod: string;
  gatewayOrderId?: string;
  proofImageUrl?: string;
  status: string;
  rejectionReason?: string;
  reviewedAt?: Date;
  createdAt?: Date;
}

export interface AdminUserWithdrawalItem {
  id: string;
  orderNo: string;
  amount: string;
  fee: string;
  netAmount: string;
  status: string;
  payoutRef?: string;
  rejectionReason?: string;
  reviewedAt?: Date;
  createdAt?: Date;
}

export interface AdminUserBankItem {
  id: string;
  methodType: string;
  accountTitle: string;
  accountNumber: string;
  bankName?: string;
  ifscOrBranchCode?: string;
  isDefault: boolean;
  isVerified: boolean;
  createdAt?: Date;
}

export interface AdminUserTransactionItem {
  id: string;
  referenceId: string;
  type: string;
  direction: string;
  amount: string;
  balanceBefore: string;
  balanceAfter: string;
  status: string;
  remark?: string;
  createdAt?: Date;
}

export interface AdminUserGameBetItem {
  id: string;
  roundId: string;
  gameTitle: string;
  betAmount: string;
  validBetAmount: string;
  winAmount: string;
  netProfit: string;
  status: string;
  settledAt?: Date;
  createdAt?: Date;
}

export interface AdminUserReferralItem {
  id: string;
  userId: string;
  userLabel: string;
  inviteCodeUsed: string;
  tierLevel: number;
  totalSubordinateDeposit: string;
  totalSubordinateBet: string;
  commissionEarned: string;
  createdAt?: Date;
}

export interface AdminUserPromoClaimItem {
  id: string;
  promotionTitle: string;
  amount: string;
  status: string;
  claimedAt?: Date;
}

export interface AdminUserFavoriteGameItem {
  id: string;
  gameId: string;
  title: string;
  gameCode: string;
  provider: string;
  createdAt?: Date;
}

export interface AdminUserMessageReadItem {
  id: string;
  messageId: string;
  title: string;
  type: string;
  readAt: Date;
}

export interface AdminUserAuditLogItem {
  id: string;
  actorRole: string;
  action: string;
  targetType?: string;
  before?: Record<string, unknown>;
  after?: Record<string, unknown>;
  ipAddress?: string;
  createdAt?: Date;
}

export interface AdminUserOtpLogItem {
  id: string;
  target: string;
  channel: string;
  purpose: string;
  attempts: number;
  expiresAt: Date;
  verifiedAt?: Date;
  ipAddress?: string;
  createdAt?: Date;
}

export interface AdminUserDetailData {
  user: SafeUserResponse;
  sessions: AdminUserSessionSummary[];
  security: AdminUserSecuritySummary;
  wallet: AdminUserWalletSummary;
  recentFeedbacks: AdminUserRecentFeedback[];
  deposits: AdminUserDepositItem[];
  withdrawals: AdminUserWithdrawalItem[];
  bankAccounts: AdminUserBankItem[];
  transactions: AdminUserTransactionItem[];
  gameBets: AdminUserGameBetItem[];
  referredBy: AdminUserReferralItem | null;
  referrals: AdminUserReferralItem[];
  promoClaims: AdminUserPromoClaimItem[];
  favoriteGames: AdminUserFavoriteGameItem[];
  readMessages: AdminUserMessageReadItem[];
  auditLogs: AdminUserAuditLogItem[];
  otpLogs: AdminUserOtpLogItem[];
  counts: {
    totalSessions: number;
    activeSessions: number;
    totalFeedbacks: number;
    pendingFeedbacks: number;
    depositsCount: number;
    withdrawalsCount: number;
    bankAccountsCount: number;
    transactionsCount: number;
    referralsCount: number;
    gameBetsCount: number;
    promoClaimsCount: number;
    favoriteGamesCount: number;
    readMessagesCount: number;
    auditLogsCount: number;
  };
}

function formatPopulatedUserLabel(value: unknown): { id: string; label: string } {
  if (!value || typeof value !== 'object' || !('_id' in value)) {
    const id = value instanceof Types.ObjectId ? value.toString() : typeof value === 'string' ? value : '';
    return { id, label: id || 'Unknown' };
  }
  const u = value as { _id: Types.ObjectId; nickName?: string; accountId?: string; countryCode?: string; phoneNumber?: string };
  const label = u.nickName || u.accountId || (u.phoneNumber ? `${u.countryCode ? `${u.countryCode}-` : ''}${u.phoneNumber}` : u._id.toString());
  return { id: u._id.toString(), label };
}

/**
 * Loads a complete safe 360-degree user profile snapshot for the admin detail view.
 */
@Injectable()
export class AdminUserDetailService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @InjectModel(UserSession.name) private readonly sessionModel: Model<UserSessionDocument>,
    @InjectModel(SecuritySettings.name) private readonly securityModel: Model<SecuritySettingsDocument>,
    @InjectModel(Wallet.name) private readonly walletModel: Model<WalletDocument>,
    @InjectModel(Transaction.name) private readonly transactionModel: Model<TransactionDocument>,
    @InjectModel(Deposit.name) private readonly depositModel: Model<DepositDocument>,
    @InjectModel(Withdrawal.name) private readonly withdrawalModel: Model<WithdrawalDocument>,
    @InjectModel(BankAccount.name) private readonly bankAccountModel: Model<BankAccountDocument>,
    @InjectModel(Referral.name) private readonly referralModel: Model<ReferralDocument>,
    @InjectModel(GameBet.name) private readonly gameBetModel: Model<GameBetDocument>,
    @InjectModel(FavoriteGame.name) private readonly favoriteGameModel: Model<FavoriteGameDocument>,
    @InjectModel(PromoClaim.name) private readonly promoClaimModel: Model<PromoClaimDocument>,
    @InjectModel(UserMessage.name) private readonly userMessageModel: Model<UserMessageDocument>,
    @InjectModel(RewardFeedback.name) private readonly feedbackModel: Model<RewardFeedbackDocument>,
    @InjectModel(AuditLog.name) private readonly auditLogModel: Model<AuditLogDocument>,
    @InjectModel(OtpVerification.name) private readonly otpModel: Model<OtpVerificationDocument>,
  ) {}

  async getUserDetail(userId: string): Promise<ServiceResponse<AdminUserDetailData>> {
    if (!Types.ObjectId.isValid(userId)) {
      return { success: false, message: messages.INVALID_USER_ID };
    }

    const userObjectId = new Types.ObjectId(userId);
    const user = await this.userModel.findById(userObjectId).exec();
    if (!user) {
      return { success: false, message: messages.USER_NOT_FOUND };
    }

    const otpTargets: string[] = [];
    if (user.phoneNumber) {
      otpTargets.push(user.phoneNumber, `${user.countryCode ?? ''}${user.phoneNumber}`);
    }
    if (user.email) {
      otpTargets.push(user.email);
    }

    const [
      sessions,
      securityDoc,
      walletDoc,
      recentFeedbackDocs,
      depositDocs,
      withdrawalDocs,
      bankAccountDocs,
      transactionDocs,
      gameBetDocs,
      referredByDoc,
      referralDocs,
      promoClaimDocs,
      favoriteGameDocs,
      readMessageDocs,
      auditLogDocs,
      otpDocs,
      totalFeedbacks,
      pendingFeedbacks,
      depositsCount,
      withdrawalsCount,
      bankAccountsCount,
      transactionsCount,
      referralsCount,
      gameBetsCount,
      promoClaimsCount,
      favoriteGamesCount,
      readMessagesCount,
      auditLogsCount,
    ] = await Promise.all([
      this.sessionModel.find({ userId: userObjectId }).sort({ isActive: -1, lastActiveAt: -1 }).limit(50).exec(),
      this.securityModel.findOne({ userId: userObjectId }).populate('securityQuestionId', 'question').exec(),
      this.walletModel.findOne({ userId: userObjectId }).exec(),
      this.feedbackModel.find({ userId: userObjectId }).sort({ createdAt: -1 }).limit(20).exec(),
      this.depositModel.find({ userId: userObjectId }).sort({ createdAt: -1 }).limit(30).exec(),
      this.withdrawalModel.find({ userId: userObjectId }).sort({ createdAt: -1 }).limit(30).exec(),
      this.bankAccountModel.find({ userId: userObjectId }).sort({ createdAt: -1 }).exec(),
      this.transactionModel.find({ userId: userObjectId }).sort({ createdAt: -1 }).limit(30).exec(),
      this.gameBetModel.find({ userId: userObjectId }).sort({ createdAt: -1 }).limit(30).populate('gameId', 'title').exec(),
      this.referralModel.findOne({ inviteeId: userObjectId }).populate('inviterId', 'nickName accountId countryCode phoneNumber').exec(),
      this.referralModel.find({ inviterId: userObjectId }).sort({ createdAt: -1 }).limit(30).populate('inviteeId', 'nickName accountId countryCode phoneNumber').exec(),
      this.promoClaimModel.find({ userId: userObjectId }).sort({ createdAt: -1 }).limit(30).populate('promotionId', 'title').exec(),
      this.favoriteGameModel.find({ userId: userObjectId }).sort({ createdAt: -1 }).limit(30).populate('gameId', 'title gameCode provider').exec(),
      this.userMessageModel.find({ userId: userObjectId, isRead: true }).sort({ readAt: -1 }).limit(30).populate('messageId', 'title type').exec(),
      this.auditLogModel.find({ targetId: userObjectId }).sort({ createdAt: -1 }).limit(30).exec(),
      otpTargets.length > 0
        ? this.otpModel
            .find({ target: { $in: otpTargets } })
            .select('-code')
            .sort({ createdAt: -1 })
            .limit(20)
            .exec()
        : Promise.resolve([]),
      this.feedbackModel.countDocuments({ userId: userObjectId }).exec(),
      this.feedbackModel.countDocuments({ userId: userObjectId, status: FeedbackStatusEnum.PENDING }).exec(),
      this.depositModel.countDocuments({ userId: userObjectId }).exec(),
      this.withdrawalModel.countDocuments({ userId: userObjectId }).exec(),
      this.bankAccountModel.countDocuments({ userId: userObjectId }).exec(),
      this.transactionModel.countDocuments({ userId: userObjectId }).exec(),
      this.referralModel.countDocuments({ inviterId: userObjectId }).exec(),
      this.gameBetModel.countDocuments({ userId: userObjectId }).exec(),
      this.promoClaimModel.countDocuments({ userId: userObjectId }).exec(),
      this.favoriteGameModel.countDocuments({ userId: userObjectId }).exec(),
      this.userMessageModel.countDocuments({ userId: userObjectId, isRead: true }).exec(),
      this.auditLogModel.countDocuments({ targetId: userObjectId }).exec(),
    ]);

    const sortedSessions = [...sessions].sort((a, b) => {
      if (a.isActive !== b.isActive) return a.isActive ? -1 : 1;
      const aTime = new Date(a.isActive ? a.lastActiveAt : (a.revokedAt ?? a.lastActiveAt)).getTime();
      const bTime = new Date(b.isActive ? b.lastActiveAt : (b.revokedAt ?? b.lastActiveAt)).getTime();
      return bTime - aTime;
    });

    const mappedSessions: AdminUserSessionSummary[] = sortedSessions.map((s) => ({
      id: s._id.toString(),
      deviceId: s.deviceId,
      clientName: s.clientName,
      clientVersion: s.clientVersion,
      deviceType: s.deviceType,
      deviceBrand: s.deviceBrand,
      deviceModel: s.deviceModel,
      browserName: s.browserName,
      browserVersion: s.browserVersion,
      browserEngine: s.browserEngine,
      operatingSystem: s.operatingSystem,
      osVersion: s.osVersion,
      userAgent: s.userAgent,
      screenResolution: s.screenResolution,
      language: s.language,
      timezone: s.timezone,
      connectionType: s.connectionType,
      ipAddress: s.ipAddress,
      country: s.country,
      countryCode: s.countryCode,
      state: s.state,
      city: s.city,
      region: s.region,
      latitude: s.latitude,
      longitude: s.longitude,
      loginAt: s.loginAt,
      lastActiveAt: s.lastActiveAt,
      expiresAt: s.expiresAt,
      revokedAt: s.revokedAt,
      revokeReason: s.revokeReason,
      isActive: s.isActive,
    }));

    const populatedQuestion = securityDoc?.securityQuestionId as unknown as { question?: string } | undefined;
    const security: AdminUserSecuritySummary = {
      isWithdrawalPasswordSet: Boolean(securityDoc?.isWithdrawalPasswordSet),
      totpEnabled: Boolean(securityDoc?.totpEnabled),
      hasSecurityQuestion: Boolean(securityDoc?.securityQuestionId),
      securityQuestionText: typeof populatedQuestion === 'object' ? populatedQuestion?.question : undefined,
      failedLoginAttempts: securityDoc?.failedLoginAttempts ?? 0,
      lockedUntil: securityDoc?.lockedUntil ?? null,
      passwordChangedAt: securityDoc?.passwordChangedAt,
      withdrawalPasswordChangedAt: securityDoc?.withdrawalPasswordChangedAt,
      googleLinked: Boolean(securityDoc?.thirdPartyLinks?.googleId),
      notOnlyWalletLinked: Boolean(securityDoc?.thirdPartyLinks?.notOnlyWalletId),
    };

    const wallet: AdminUserWalletSummary = {
      currency: walletDoc?.currency ?? CurrencyEnum.PKR,
      availableBalance: walletDoc?.availableBalance?.toString() ?? '0',
      bonusBalance: walletDoc?.bonusBalance?.toString() ?? '0',
      lockedBalance: walletDoc?.lockedBalance?.toString() ?? '0',
      wageringRequired: walletDoc?.wageringRequired?.toString() ?? '0',
      wageringCompleted: walletDoc?.wageringCompleted?.toString() ?? '0',
      totalDeposited: walletDoc?.totalDeposited?.toString() ?? '0',
      totalWithdrawn: walletDoc?.totalWithdrawn?.toString() ?? '0',
      totalBonusClaimed: walletDoc?.totalBonusClaimed?.toString() ?? '0',
    };

    const recentFeedbacks: AdminUserRecentFeedback[] = recentFeedbackDocs.map((fb) => {
      const ts = fb as unknown as { createdAt?: Date };
      return {
        id: fb._id.toString(),
        type: fb.type,
        content: fb.content,
        attachments: fb.attachments ?? [],
        status: fb.status,
        rewardAmount: fb.rewardAmount?.toString() ?? '0',
        isRewardClaimed: fb.isRewardClaimed,
        adminNote: fb.adminNote,
        createdAt: ts.createdAt,
      };
    });

    const deposits: AdminUserDepositItem[] = depositDocs.map((d) => {
      const ts = d as unknown as { createdAt?: Date };
      return {
        id: d._id.toString(),
        orderNo: d.orderNo,
        amount: d.amount?.toString() ?? '0',
        bonusAmount: d.bonusAmount?.toString() ?? '0',
        paymentMethod: d.paymentMethod,
        gatewayOrderId: d.gatewayOrderId,
        proofImageUrl: d.proofImageUrl,
        status: d.status,
        rejectionReason: d.rejectionReason,
        reviewedAt: d.reviewedAt,
        createdAt: ts.createdAt,
      };
    });

    const withdrawals: AdminUserWithdrawalItem[] = withdrawalDocs.map((w) => {
      const ts = w as unknown as { createdAt?: Date };
      return {
        id: w._id.toString(),
        orderNo: w.orderNo,
        amount: w.amount?.toString() ?? '0',
        fee: w.fee?.toString() ?? '0',
        netAmount: w.netAmount?.toString() ?? '0',
        status: w.status,
        payoutRef: w.payoutRef,
        rejectionReason: w.rejectionReason,
        reviewedAt: w.reviewedAt,
        createdAt: ts.createdAt,
      };
    });

    const bankAccounts: AdminUserBankItem[] = bankAccountDocs.map((b) => {
      const ts = b as unknown as { createdAt?: Date };
      return {
        id: b._id.toString(),
        methodType: b.methodType,
        accountTitle: b.accountTitle,
        accountNumber: b.accountNumber,
        bankName: b.bankName,
        ifscOrBranchCode: b.ifscOrBranchCode,
        isDefault: b.isDefault,
        isVerified: b.isVerified,
        createdAt: ts.createdAt,
      };
    });

    const transactions: AdminUserTransactionItem[] = transactionDocs.map((t) => {
      const ts = t as unknown as { createdAt?: Date };
      return {
        id: t._id.toString(),
        referenceId: t.referenceId,
        type: t.type,
        direction: t.direction,
        amount: t.amount?.toString() ?? '0',
        balanceBefore: t.balanceBefore?.toString() ?? '0',
        balanceAfter: t.balanceAfter?.toString() ?? '0',
        status: t.status,
        remark: t.remark,
        createdAt: ts.createdAt,
      };
    });

    const gameBets: AdminUserGameBetItem[] = gameBetDocs.map((g) => {
      const ts = g as unknown as { createdAt?: Date };
      const gameObj = g.gameId as unknown as { title?: string } | undefined;
      return {
        id: g._id.toString(),
        roundId: g.roundId,
        gameTitle: typeof gameObj === 'object' && gameObj?.title ? gameObj.title : String(g.gameId),
        betAmount: g.betAmount?.toString() ?? '0',
        validBetAmount: g.validBetAmount?.toString() ?? '0',
        winAmount: g.winAmount?.toString() ?? '0',
        netProfit: g.netProfit?.toString() ?? '0',
        status: g.status,
        settledAt: g.settledAt,
        createdAt: ts.createdAt,
      };
    });

    const mapReferral = (r: ReferralDocument, targetField: 'inviterId' | 'inviteeId'): AdminUserReferralItem => {
      const ts = r as unknown as { createdAt?: Date };
      const info = formatPopulatedUserLabel(r[targetField]);
      return {
        id: r._id.toString(),
        userId: info.id,
        userLabel: info.label,
        inviteCodeUsed: r.inviteCodeUsed,
        tierLevel: r.tierLevel,
        totalSubordinateDeposit: r.totalSubordinateDeposit?.toString() ?? '0',
        totalSubordinateBet: r.totalSubordinateBet?.toString() ?? '0',
        commissionEarned: r.commissionEarned?.toString() ?? '0',
        createdAt: ts.createdAt,
      };
    };

    const promoClaims: AdminUserPromoClaimItem[] = promoClaimDocs.map((pc) => {
      const promoObj = pc.promotionId as unknown as { title?: string } | undefined;
      return {
        id: pc._id.toString(),
        promotionTitle: typeof promoObj === 'object' && promoObj?.title ? promoObj.title : String(pc.promotionId),
        amount: pc.amount?.toString() ?? '0',
        status: pc.status,
        claimedAt: pc.claimedAt,
      };
    });

    const favoriteGames: AdminUserFavoriteGameItem[] = favoriteGameDocs.map((fg) => {
      const ts = fg as unknown as { createdAt?: Date };
      const gObj = fg.gameId as unknown as { _id?: Types.ObjectId; title?: string; gameCode?: string; provider?: string } | undefined;
      return {
        id: fg._id.toString(),
        gameId: typeof gObj === 'object' && gObj?._id ? gObj._id.toString() : String(fg.gameId),
        title: typeof gObj === 'object' && gObj?.title ? gObj.title : 'Game',
        gameCode: typeof gObj === 'object' && gObj?.gameCode ? gObj.gameCode : '',
        provider: typeof gObj === 'object' && gObj?.provider ? gObj.provider : '',
        createdAt: ts.createdAt,
      };
    });

    const readMessages: AdminUserMessageReadItem[] = readMessageDocs.map((rm) => {
      const msgObj = rm.messageId as unknown as { _id?: Types.ObjectId; title?: string; type?: string } | undefined;
      return {
        id: rm._id.toString(),
        messageId: typeof msgObj === 'object' && msgObj?._id ? msgObj._id.toString() : String(rm.messageId),
        title: typeof msgObj === 'object' && msgObj?.title ? msgObj.title : 'Message',
        type: typeof msgObj === 'object' && msgObj?.type ? msgObj.type : '',
        readAt: rm.readAt ?? new Date(),
      };
    });

    const auditLogs: AdminUserAuditLogItem[] = auditLogDocs.map((al) => {
      const ts = al as unknown as { createdAt?: Date };
      return {
        id: al._id.toString(),
        actorRole: al.actorRole,
        action: al.action,
        targetType: al.targetType,
        before: al.before,
        after: al.after,
        ipAddress: al.ipAddress,
        createdAt: ts.createdAt,
      };
    });

    const otpLogs: AdminUserOtpLogItem[] = otpDocs.map((otp) => {
      const ts = otp as unknown as { createdAt?: Date };
      return {
        id: otp._id.toString(),
        target: otp.target,
        channel: otp.channel,
        purpose: otp.purpose,
        attempts: otp.attempts,
        expiresAt: otp.expiresAt,
        verifiedAt: otp.verifiedAt,
        ipAddress: otp.ipAddress,
        createdAt: ts.createdAt,
      };
    });

    const userTimestamps = user as unknown as { createdAt?: Date; updatedAt?: Date };
    const safeUser: SafeUserResponse = {
      id: user._id.toString(),
      registerAs: user.registerAs,
      role: user.role,
      countryCode: user.countryCode,
      phoneNumber: user.phoneNumber,
      accountId: user.accountId,
      email: user.email,
      isPhoneVerified: user.isPhoneVerified,
      isEmailVerified: user.isEmailVerified,
      agreedToTerms: user.agreedToTerms,
      agreedToTermsAt: user.agreedToTermsAt,
      nickName: user.nickName,
      displayNamePreference: user.displayNamePreference ?? DisplayNamePreferenceEnum.NICKNAME,
      themePreference: user.themePreference ?? ThemePreferenceEnum.SYSTEM,
      themeSchedule: user.themeSchedule ?? { start: '22:00', end: '06:00' },
      dateOfBirth: user.dateOfBirth,
      socialAccounts: user.socialAccounts ?? {},
      profilePic: user.profilePic,
      createdAt: userTimestamps.createdAt,
      updatedAt: userTimestamps.updatedAt,
    };

    return {
      success: true,
      message: messages.USER_FETCHED_SUCCESSFULLY,
      data: {
        user: safeUser,
        sessions: mappedSessions,
        security,
        wallet,
        recentFeedbacks,
        deposits,
        withdrawals,
        bankAccounts,
        transactions,
        gameBets,
        referredBy: referredByDoc ? mapReferral(referredByDoc, 'inviterId') : null,
        referrals: referralDocs.map((r) => mapReferral(r, 'inviteeId')),
        promoClaims,
        favoriteGames,
        readMessages,
        auditLogs,
        otpLogs,
        counts: {
          totalSessions: mappedSessions.length,
          activeSessions: mappedSessions.filter((s) => s.isActive).length,
          totalFeedbacks,
          pendingFeedbacks,
          depositsCount,
          withdrawalsCount,
          bankAccountsCount,
          transactionsCount,
          referralsCount,
          gameBetsCount,
          promoClaimsCount,
          favoriteGamesCount,
          readMessagesCount,
          auditLogsCount,
        },
      },
    };
  }
}
