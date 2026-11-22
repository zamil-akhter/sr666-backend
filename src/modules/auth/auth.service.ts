import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import * as bcrypt from 'bcrypt';
import type { Model } from 'mongoose';
import type { LoginDto } from './dto/login.dto';
import type { RegisterDto } from './dto/register.dto';
import { DisplayNamePreferenceEnum, RegisterAsEnum, RoleEnum, ThemePreferenceEnum } from 'src/common/helpers/enum';
import { messages } from 'src/common/helpers/messages';
import { SocialAccounts, ThemeSchedule, User, UserDocument } from 'src/schemas/user.schema';

export interface SafeUserResponse {
  id: string;
  registerAs: RegisterAsEnum;
  role: RoleEnum;
  countryCode?: string;
  phoneNumber?: string;
  accountId?: string;
  email?: string;
  isPhoneVerified: boolean;
  isEmailVerified: boolean;
  agreedToTerms: boolean;
  agreedToTermsAt: Date;
  nickName?: string;
  displayNamePreference: DisplayNamePreferenceEnum;
  themePreference: ThemePreferenceEnum;
  themeSchedule: ThemeSchedule;
  dateOfBirth?: Date;
  socialAccounts: SocialAccounts;
  profilePic?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface RegisterData {
  accessToken: string;
  user: SafeUserResponse;
}

export interface ServiceResponse<T = undefined> {
  success: boolean;
  message: string;
  data?: T;
}

interface MongoDuplicateKeyError {
  code?: number;
  keyPattern?: Record<string, unknown>;
}

function isDuplicateKeyError(error: unknown): error is MongoDuplicateKeyError {
  return typeof error === 'object' && error !== null && (error as MongoDuplicateKeyError).code === 11000;
}

/**
 * Handles user registration, login, password hashing, and JWT issuance.
 */
@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async register(dto: RegisterDto): Promise<ServiceResponse<RegisterData>> {
    const methodValidation = this.validateMethodRules(dto);
    if (!methodValidation.success) {
      return { success: false, message: methodValidation.message };
    }

    const duplicateCheck = await this.checkDuplicates(dto);
    if (!duplicateCheck.success) {
      return { success: false, message: duplicateCheck.message };
    }

    const saltRounds = this.configService.get<number>('jwt.bcryptSaltRounds') ?? 10;
    const hashedPassword = dto.password ? await bcrypt.hash(dto.password, saltRounds) : undefined;
    const isPhone = dto.registerAs === RegisterAsEnum.PHONE;

    let createdUser: UserDocument;
    try {
      createdUser = await this.userModel.create({
        registerAs: dto.registerAs,
        role: RoleEnum.USER,
        countryCode: isPhone ? dto.countryCode : undefined,
        phoneNumber: isPhone ? dto.phoneNumber : undefined,
        accountId: !isPhone ? dto.accountId : undefined,
        email: dto.email,
        password: hashedPassword,
        isPhoneVerified: isPhone && Boolean(dto.verificationCode),
        isEmailVerified: false,
        agreedToTerms: dto.agreedToTerms,
        agreedToTermsAt: new Date(),
        displayNamePreference: DisplayNamePreferenceEnum.NICKNAME,
        themePreference: ThemePreferenceEnum.SYSTEM,
        themeSchedule: { start: '22:00', end: '06:00' },
        socialAccounts: {},
      });
    } catch (error: unknown) {
      if (isDuplicateKeyError(error)) {
        const duplicateField = Object.keys(error.keyPattern ?? {})[0];
        return {
          success: false,
          message: duplicateField ? `A user with this ${duplicateField} already exists.` : messages.USER_ALREADY_EXISTS,
        };
      }
      throw error;
    }

    const accessToken = await this.jwtService.signAsync({
      sub: createdUser._id.toString(),
      registerAs: createdUser.registerAs,
      role: createdUser.role,
    });

    return {
      success: true,
      message: messages.REGISTRATION_SUCCESSFUL,
      data: {
        accessToken,
        user: this.toSafeUser(createdUser),
      },
    };
  }

  async login(dto: LoginDto): Promise<ServiceResponse<RegisterData>> {
    const filter = dto.loginAs === RegisterAsEnum.PHONE ? { countryCode: dto.countryCode, phoneNumber: dto.phoneNumber } : { accountId: dto.accountId };

    const user = await this.userModel.findOne(filter).select('+password').exec();

    if (!user) {
      return { success: false, message: messages.INVALID_CREDENTIALS };
    }

    if (!user.password) {
      return { success: false, message: messages.PASSWORD_NOT_SET };
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.password);
    if (!isPasswordValid) {
      return { success: false, message: messages.INVALID_CREDENTIALS };
    }

    const accessToken = await this.jwtService.signAsync({
      sub: user._id.toString(),
      registerAs: user.registerAs,
      role: user.role,
    });

    return {
      success: true,
      message: messages.LOGIN_SUCCESSFUL,
      data: {
        accessToken,
        user: this.toSafeUser(user),
      },
    };
  }

  private validateMethodRules(dto: RegisterDto): ServiceResponse {
    if (dto.registerAs === RegisterAsEnum.PHONE) {
      if (!dto.password && !dto.verificationCode) {
        return { success: false, message: messages.PHONE_AUTH_METHOD_REQUIRED };
      }
      return { success: true, message: '' };
    }

    if (dto.verificationCode) {
      return { success: false, message: messages.VERIFICATION_CODE_PHONE_ONLY };
    }

    if (!dto.password) {
      return { success: false, message: messages.ACCOUNT_PASSWORD_REQUIRED };
    }

    return { success: true, message: '' };
  }

  private async checkDuplicates(dto: RegisterDto): Promise<ServiceResponse> {
    if (dto.registerAs === RegisterAsEnum.PHONE && dto.countryCode && dto.phoneNumber) {
      const existingPhone = await this.userModel
        .exists({
          countryCode: dto.countryCode,
          phoneNumber: dto.phoneNumber,
        })
        .exec();

      if (existingPhone) {
        return { success: false, message: messages.PHONE_ALREADY_EXISTS };
      }
    }

    if (dto.registerAs === RegisterAsEnum.ACCOUNT && dto.accountId) {
      const existingAccount = await this.userModel.exists({ accountId: dto.accountId }).exec();

      if (existingAccount) {
        return { success: false, message: messages.ACCOUNT_ALREADY_EXISTS };
      }
    }

    if (dto.email) {
      const existingEmail = await this.userModel.exists({ email: dto.email }).exec();

      if (existingEmail) {
        return { success: false, message: messages.EMAIL_ALREADY_EXISTS };
      }
    }

    return { success: true, message: '' };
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
