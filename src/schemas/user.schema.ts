import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { HydratedDocument } from 'mongoose';
import { DisplayNamePreferenceEnum, RegisterAsEnum, RoleEnum, ThemePreferenceEnum } from 'src/common/helpers/enum';

/**
 * Embedded subdocument storing optional linked social accounts.
 */
@Schema({ _id: false })
export class SocialAccounts {
  @Prop({ type: String, trim: true })
  whatsapp?: string;

  @Prop({ type: String, trim: true })
  facebook?: string;

  @Prop({ type: String, trim: true })
  telegram?: string;

  @Prop({ type: String, trim: true })
  instagram?: string;
}

export const SocialAccountsSchema = SchemaFactory.createForClass(SocialAccounts);

/**
 * Embedded subdocument storing overnight theme schedule times in HH:mm format.
 */
@Schema({ _id: false })
export class ThemeSchedule {
  @Prop({ type: String, default: '22:00', trim: true })
  start!: string;

  @Prop({ type: String, default: '06:00', trim: true })
  end!: string;
}

export const ThemeScheduleSchema = SchemaFactory.createForClass(ThemeSchedule);

export type UserDocument = HydratedDocument<User>;

/**
 * Primary user account schema persisted in the "users" MongoDB collection.
 */
@Schema({ timestamps: true, collection: 'users' })
export class User {
  @Prop({ type: String, enum: Object.values(RegisterAsEnum), required: true })
  registerAs!: RegisterAsEnum;

  @Prop({
    type: String,
    enum: Object.values(RoleEnum),
    default: RoleEnum.USER,
    required: true,
  })
  role!: RoleEnum;

  @Prop({ type: String, trim: true })
  countryCode?: string;

  @Prop({ type: String, trim: true })
  phoneNumber?: string;

  @Prop({ type: String, trim: true })
  accountId?: string;

  @Prop({ type: String, trim: true, lowercase: true })
  email?: string;

  @Prop({ type: String, select: false })
  password?: string;

  @Prop({ type: String, select: false })
  withdrawalPassword?: string;

  @Prop({ type: Boolean, default: false })
  isPhoneVerified!: boolean;

  @Prop({ type: Boolean, default: false })
  isEmailVerified!: boolean;

  @Prop({ type: Boolean, default: false })
  agreedToTerms!: boolean;

  @Prop({ type: Date, default: () => new Date() })
  agreedToTermsAt!: Date;

  @Prop({ type: String, trim: true })
  nickName?: string;

  @Prop({
    type: String,
    enum: Object.values(DisplayNamePreferenceEnum),
    default: DisplayNamePreferenceEnum.NICKNAME,
    required: true,
  })
  displayNamePreference!: DisplayNamePreferenceEnum;

  @Prop({
    type: String,
    enum: Object.values(ThemePreferenceEnum),
    default: ThemePreferenceEnum.SYSTEM,
    required: true,
  })
  themePreference!: ThemePreferenceEnum;

  @Prop({
    type: ThemeScheduleSchema,
    default: () => ({ start: '22:00', end: '06:00' }),
  })
  themeSchedule!: ThemeSchedule;

  @Prop({ type: Date })
  dateOfBirth?: Date;

  @Prop({ type: SocialAccountsSchema, default: () => ({}) })
  socialAccounts!: SocialAccounts;

  @Prop({ type: String, trim: true })
  profilePic?: string;
}

export const UserSchema = SchemaFactory.createForClass(User);

// Partial unique indexes prevent collisions while allowing omitted optional identifiers.
UserSchema.index(
  { countryCode: 1, phoneNumber: 1 },
  {
    unique: true,
    partialFilterExpression: {
      countryCode: { $type: 'string' },
      phoneNumber: { $type: 'string' },
    },
  },
);

UserSchema.index(
  { accountId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      accountId: { $type: 'string' },
    },
  },
);

UserSchema.index(
  { email: 1 },
  {
    unique: true,
    partialFilterExpression: {
      email: { $type: 'string' },
    },
  },
);
