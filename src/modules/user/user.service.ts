import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import * as bcrypt from 'bcrypt';
import { isValidObjectId, Types } from 'mongoose';
import type { Model } from 'mongoose';
import { DisplayNamePreferenceEnum, ThemePreferenceEnum } from 'src/common/helpers/enum';
import { messages } from 'src/common/helpers/messages';
import type { SafeUserResponse, ServiceResponse } from 'src/modules/auth/auth.service';
import { SecuritySettings } from 'src/schemas/security-settings.schema';
import type { SecuritySettingsDocument } from 'src/schemas/security-settings.schema';
import { User } from 'src/schemas/user.schema';
import type { UserDocument } from 'src/schemas/user.schema';
import type { ChangePasswordDto } from './dto/change-password.dto';
import type { SetWithdrawalPasswordDto } from './dto/set-withdrawal-password.dto';
import type { UpdateMeDto } from './dto/update-me.dto';

export interface WithdrawalPasswordStatusResponse {
  isWithdrawalPasswordSet: boolean;
  withdrawalPasswordChangedAt: Date | null;
}

export interface ChangePasswordResponse {
  passwordChangedAt: Date;
}

interface MongoDuplicateKeyError {
  code?: number;
  keyPattern?: Record<string, unknown>;
}

function isDuplicateKeyError(error: unknown): error is MongoDuplicateKeyError {
  return typeof error === 'object' && error !== null && (error as MongoDuplicateKeyError).code === 11000;
}

function isAtLeast18YearsOld(date: Date): boolean {
  const now = new Date();
  const cutoff = new Date(now.getFullYear() - 18, now.getMonth(), now.getDate());
  return date <= cutoff;
}

/**
 * Handles user profile lookups, updates, and sanitized response mapping.
 */
@Injectable()
export class UserService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @InjectModel(SecuritySettings.name) private readonly securitySettingsModel: Model<SecuritySettingsDocument>,
    private readonly configService: ConfigService,
  ) {}

  async getMe(userId: string): Promise<ServiceResponse<SafeUserResponse>> {
    if (!isValidObjectId(userId)) {
      return { success: false, message: messages.USER_NOT_FOUND };
    }

    const user = await this.userModel.findById(userId).exec();
    if (!user) {
      return { success: false, message: messages.USER_NOT_FOUND };
    }

    return {
      success: true,
      message: messages.USER_FETCHED_SUCCESSFULLY,
      data: this.toSafeUser(user),
    };
  }

  async updateMe(userId: string, dto: UpdateMeDto): Promise<ServiceResponse<SafeUserResponse>> {
    if (!isValidObjectId(userId)) {
      return { success: false, message: messages.USER_NOT_FOUND };
    }

    const user = await this.userModel.findById(userId).exec();
    if (!user) {
      return { success: false, message: messages.USER_NOT_FOUND };
    }

    if (dto.email !== undefined && dto.email !== user.email) {
      const existingEmail = await this.userModel.exists({ email: dto.email, _id: { $ne: user._id } }).exec();
      if (existingEmail) {
        return { success: false, message: messages.EMAIL_ALREADY_EXISTS };
      }
      user.email = dto.email;
      user.isEmailVerified = false;
    }

    if (dto.dateOfBirth !== undefined) {
      if (user.dateOfBirth) {
        return { success: false, message: messages.DOB_ALREADY_SET };
      }

      const parsedDob = new Date(dto.dateOfBirth);
      if (Number.isNaN(parsedDob.getTime()) || !isAtLeast18YearsOld(parsedDob)) {
        return { success: false, message: messages.AGE_RESTRICTION };
      }
      user.dateOfBirth = parsedDob;
    }

    if (dto.nickName !== undefined) {
      user.nickName = dto.nickName;
    }

    if (dto.displayNamePreference !== undefined) {
      user.displayNamePreference = dto.displayNamePreference;
    }

    if (dto.themePreference !== undefined) {
      user.themePreference = dto.themePreference;
    }

    if (dto.themeSchedule !== undefined) {
      user.themeSchedule = {
        start: dto.themeSchedule.start ?? user.themeSchedule?.start ?? '22:00',
        end: dto.themeSchedule.end ?? user.themeSchedule?.end ?? '06:00',
      };
    }

    if (dto.profilePic !== undefined) {
      user.profilePic = dto.profilePic;
    }

    if (dto.socialAccounts !== undefined) {
      user.socialAccounts = {
        whatsapp: dto.socialAccounts.whatsapp ?? user.socialAccounts?.whatsapp,
        facebook: dto.socialAccounts.facebook ?? user.socialAccounts?.facebook,
        telegram: dto.socialAccounts.telegram ?? user.socialAccounts?.telegram,
        instagram: dto.socialAccounts.instagram ?? user.socialAccounts?.instagram,
      };
    }

    try {
      await user.save();
    } catch (error: unknown) {
      if (isDuplicateKeyError(error)) {
        const duplicateField = Object.keys(error.keyPattern ?? {})[0];
        return {
          success: false,
          message: duplicateField ? `A user with this ${duplicateField} already exists` : messages.USER_ALREADY_EXISTS,
        };
      }
      throw error;
    }

    return {
      success: true,
      message: messages.USER_UPDATED_SUCCESSFULLY,
      data: this.toSafeUser(user),
    };
  }

  async getWithdrawalPasswordStatus(userId: string): Promise<ServiceResponse<WithdrawalPasswordStatusResponse>> {
    if (!isValidObjectId(userId)) {
      return { success: false, message: messages.USER_NOT_FOUND };
    }

    const settings = await this.securitySettingsModel
      .findOne({ userId: new Types.ObjectId(userId) })
      .select('isWithdrawalPasswordSet withdrawalPasswordChangedAt')
      .lean();

    return {
      success: true,
      message: messages.WITHDRAWAL_PASSWORD_STATUS_FETCHED,
      data: {
        isWithdrawalPasswordSet: Boolean(settings?.isWithdrawalPasswordSet),
        withdrawalPasswordChangedAt: settings?.withdrawalPasswordChangedAt ?? null,
      },
    };
  }

  async setWithdrawalPassword(userId: string, dto: SetWithdrawalPasswordDto): Promise<ServiceResponse<WithdrawalPasswordStatusResponse>> {
    if (!isValidObjectId(userId)) {
      return { success: false, message: messages.USER_NOT_FOUND };
    }

    const pin = dto.withdrawalPassword.trim();
    const confirmPin = dto.confirmWithdrawalPassword.trim();

    if (!/^\d{6}$/.test(pin)) {
      return { success: false, message: messages.WITHDRAWAL_PASSWORD_INVALID };
    }

    if (pin !== confirmPin) {
      return { success: false, message: messages.WITHDRAWAL_PASSWORD_MISMATCH };
    }

    const now = new Date();
    await this.securitySettingsModel.findOneAndUpdate(
      { userId: new Types.ObjectId(userId) },
      {
        $set: {
          withdrawalPassword: pin,
          isWithdrawalPasswordSet: true,
          withdrawalPasswordChangedAt: now,
        },
      },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
    );

    return {
      success: true,
      message: messages.WITHDRAWAL_PASSWORD_SAVED_SUCCESSFULLY,
      data: {
        isWithdrawalPasswordSet: true,
        withdrawalPasswordChangedAt: now,
      },
    };
  }

  async changePassword(userId: string, dto: ChangePasswordDto): Promise<ServiceResponse<ChangePasswordResponse>> {
    if (!isValidObjectId(userId)) {
      return { success: false, message: messages.USER_NOT_FOUND };
    }

    if (dto.newPassword !== dto.confirmPassword) {
      return { success: false, message: messages.PASSWORD_CONFIRM_MISMATCH };
    }

    const user = await this.userModel.findById(userId).select('+password').exec();
    if (!user) {
      return { success: false, message: messages.USER_NOT_FOUND };
    }

    if (user.password) {
      if (!dto.currentPassword || !dto.currentPassword.trim()) {
        return { success: false, message: messages.CURRENT_PASSWORD_REQUIRED };
      }
      const isCurrentValid = await bcrypt.compare(dto.currentPassword, user.password);
      if (!isCurrentValid) {
        return { success: false, message: messages.CURRENT_PASSWORD_INCORRECT };
      }
      const isSamePassword = await bcrypt.compare(dto.newPassword, user.password);
      if (isSamePassword) {
        return { success: false, message: messages.NEW_PASSWORD_SAME_AS_OLD };
      }
    }

    const saltRounds = this.configService.get<number>('jwt.bcryptSaltRounds') ?? 10;
    user.password = await bcrypt.hash(dto.newPassword, saltRounds);
    await user.save();

    return {
      success: true,
      message: messages.PASSWORD_CHANGED_SUCCESSFULLY,
      data: {
        passwordChangedAt: new Date(),
      },
    };
  }

  private toSafeUser(user: UserDocument): SafeUserResponse {
    const timestamps = user as unknown as {
      createdAt?: Date;
      updatedAt?: Date;
    };

    return {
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
      createdAt: timestamps.createdAt,
      updatedAt: timestamps.updatedAt,
    };
  }
}
