import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import type { HydratedDocument } from 'mongoose';
import { SecurityQuestion } from './security-question.schema';
import { User } from './user.schema';

/**
 * Embedded subdocument storing optional linked third-party login identifiers.
 */
@Schema({ _id: false })
export class ThirdPartyLinks {
  @Prop({ type: String, trim: true })
  googleId?: string;

  @Prop({ type: String, trim: true })
  notOnlyWalletId?: string;

  @Prop({ type: Date })
  linkedAt?: Date;
}

export const ThirdPartyLinksSchema = SchemaFactory.createForClass(ThirdPartyLinks);

export type SecuritySettingsDocument = HydratedDocument<SecuritySettings>;

/**
 * Per-user security center configuration stored in the "user_security" collection.
 */
@Schema({ timestamps: true, collection: 'user_security' })
export class SecuritySettings {
  @Prop({ type: Types.ObjectId, ref: User.name, required: true, unique: true, index: true })
  userId!: Types.ObjectId;

  @Prop({ type: String, select: false })
  withdrawalPasswordHash?: string;

  @Prop({ type: String, trim: true, select: false })
  withdrawalPassword?: string;

  @Prop({ type: Boolean, default: false, required: true })
  isWithdrawalPasswordSet!: boolean;

  @Prop({ type: Boolean, default: false, required: true })
  totpEnabled!: boolean;

  @Prop({ type: String, select: false })
  totpSecretEncrypted?: string;

  @Prop({ type: [String], default: [], select: false })
  totpBackupCodesHash!: string[];

  @Prop({ type: Types.ObjectId, ref: SecurityQuestion.name })
  securityQuestionId?: Types.ObjectId;

  @Prop({ type: String, trim: true, select: false })
  securityAnswer?: string;

  @Prop({ type: ThirdPartyLinksSchema, default: () => ({}) })
  thirdPartyLinks!: ThirdPartyLinks;

  @Prop({ type: Number, default: 0, required: true })
  failedLoginAttempts!: number;

  @Prop({ type: Date })
  lockedUntil?: Date;

  @Prop({ type: Date })
  passwordChangedAt?: Date;

  @Prop({ type: Date })
  withdrawalPasswordChangedAt?: Date;
}

export const SecuritySettingsSchema = SchemaFactory.createForClass(SecuritySettings);
