export enum RegisterAsEnum {
  PHONE = 'PHONE',
  ACCOUNT = 'ACCOUNT',
}

export enum RoleEnum {
  USER = 'USER',
  ADMIN = 'ADMIN',
}

export enum DisplayNamePreferenceEnum {
  NICKNAME = 'NICKNAME',
  ID = 'ID',
  PHONE = 'PHONE',
  ACCOUNT_ID = 'ACCOUNT_ID',
}

export enum ThemePreferenceEnum {
  LIGHT = 'LIGHT',
  DARK = 'DARK',
  SYSTEM = 'SYSTEM',
  SCHEDULED = 'SCHEDULED',
}

export enum DeviceTypeEnum {
  DESKTOP = 'DESKTOP',
  MOBILE = 'MOBILE',
  TABLET = 'TABLET',
  BOT = 'BOT',
  UNKNOWN = 'UNKNOWN',
}

export enum OtpChannelEnum {
  SMS = 'SMS',
  EMAIL = 'EMAIL',
}

export enum OtpPurposeEnum {
  REGISTER = 'REGISTER',
  LOGIN = 'LOGIN',
  VERIFY_PHONE = 'VERIFY_PHONE',
  VERIFY_EMAIL = 'VERIFY_EMAIL',
  RESET_PASSWORD = 'RESET_PASSWORD',
}

export enum CurrencyEnum {
  PKR = 'PKR',
  INR = 'INR',
  USD = 'USD',
  USDT = 'USDT',
}

export enum TransactionTypeEnum {
  DEPOSIT = 'DEPOSIT',
  WITHDRAWAL = 'WITHDRAWAL',
  BONUS = 'BONUS',
  BET = 'BET',
  WIN = 'WIN',
  REFERRAL_COMMISSION = 'REFERRAL_COMMISSION',
  FEEDBACK_REWARD = 'FEEDBACK_REWARD',
  ADJUSTMENT = 'ADJUSTMENT',
}

export enum TransactionDirectionEnum {
  CREDIT = 'CREDIT',
  DEBIT = 'DEBIT',
}

export enum TransactionStatusEnum {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED',
}

export enum PaymentMethodEnum {
  EASYPAISA = 'EASYPAISA',
  JAZZCASH = 'JAZZCASH',
  BANK = 'BANK',
  UPI = 'UPI',
  CRYPTO = 'CRYPTO',
}

export enum DepositStatusEnum {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  EXPIRED = 'EXPIRED',
}

export enum WithdrawalStatusEnum {
  PENDING = 'PENDING',
  UNDER_REVIEW = 'UNDER_REVIEW',
  APPROVED = 'APPROVED',
  PAID = 'PAID',
  REJECTED = 'REJECTED',
}

export enum BannerActionTypeEnum {
  ROUTE = 'ROUTE',
  EXTERNAL_URL = 'EXTERNAL_URL',
  PROMO = 'PROMO',
  NONE = 'NONE',
}

export enum GameBadgeEnum {
  HOT = 'HOT',
  NEW = 'NEW',
  VIP = 'VIP',
}

export enum GameBetStatusEnum {
  OPEN = 'OPEN',
  WON = 'WON',
  LOST = 'LOST',
  CANCELLED = 'CANCELLED',
}

export enum PromotionTabTypeEnum {
  EVENTS = 'EVENTS',
  MISSION = 'MISSION',
  REBATE = 'REBATE',
  VIP = 'VIP',
  PENDING = 'PENDING',
}

export enum PromotionRewardTypeEnum {
  FIXED = 'FIXED',
  PERCENT = 'PERCENT',
  RANGE = 'RANGE',
}

export enum PromoClaimStatusEnum {
  UNCLAIMED = 'UNCLAIMED',
  CLAIMED = 'CLAIMED',
  EXPIRED = 'EXPIRED',
}

export enum MessageCenterTypeEnum {
  NEWS = 'NEWS',
  NOTICE = 'NOTICE',
  MARQUEE = 'MARQUEE',
}

export enum SupportPlatformEnum {
  WHATSAPP = 'WHATSAPP',
  TELEGRAM = 'TELEGRAM',
  FACEBOOK = 'FACEBOOK',
  INSTAGRAM = 'INSTAGRAM',
}

export enum FaqCategoryEnum {
  OTHER = 'OTHER',
  CASHOUT = 'CASHOUT',
  RELOAD = 'RELOAD',
  GAME = 'GAME',
}

export enum FeedbackTypeEnum {
  FEATURE_SUGGESTION = 'FEATURE_SUGGESTION',
  UI_UX = 'UI_UX',
  BUG_REPORT = 'BUG_REPORT',
  DEPOSIT_WITHDRAWAL = 'DEPOSIT_WITHDRAWAL',
  GAME_ISSUE = 'GAME_ISSUE',
  OTHER = 'OTHER',
}

export enum FeedbackAttachmentKindEnum {
  IMAGE = 'IMAGE',
  VIDEO = 'VIDEO',
}

export enum FeedbackStatusEnum {
  PENDING = 'PENDING',
  ADOPTED = 'ADOPTED',
  REJECTED = 'REJECTED',
}

export enum FindUsLinkTypeEnum {
  OFFICIAL = 'OFFICIAL',
  MIRROR = 'MIRROR',
}
