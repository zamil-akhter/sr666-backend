import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { HydratedDocument } from 'mongoose';

/**
 * Supported registration identifier modes.
 */
export enum RegisterAs {
  PHONE = 'phone',
  ACCOUNT = 'account',
}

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

export const SocialAccountsSchema =
  SchemaFactory.createForClass(SocialAccounts);

export type UserDocument = HydratedDocument<User>;

/**
 * Primary user account schema persisted in the "users" MongoDB collection.
 */
@Schema({ timestamps: true, collection: 'users' })
export class User {
  @Prop({ type: String, required: true, unique: true, trim: true })
  profileId!: string;

  @Prop({ type: String, enum: Object.values(RegisterAs), required: true })
  registerAs!: RegisterAs;

  @Prop({ type: String, trim: true })
  countryCode?: string;

  @Prop({ type: String, trim: true })
  phoneNumber?: string;

  @Prop({ type: String, trim: true })
  accountNumber?: string;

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

  @Prop({ type: Boolean, required: true })
  agreedToTerms!: boolean;

  @Prop({ type: Date, default: () => new Date() })
  agreedToTermsAt!: Date;

  @Prop({ type: String, trim: true })
  nickName?: string;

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
  { accountNumber: 1 },
  {
    unique: true,
    partialFilterExpression: {
      accountNumber: { $type: 'string' },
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
