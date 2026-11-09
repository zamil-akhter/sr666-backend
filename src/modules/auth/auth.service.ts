import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import * as bcrypt from 'bcrypt';
import { randomInt } from 'crypto';
import type { Model } from 'mongoose';
import type { RegisterDto } from './dto/register.dto';
import { RegisterAsEnum } from 'src/common/helpers/enum';
import { messages } from 'src/common/helpers/messages';
import { SocialAccounts, User, UserDocument } from 'src/schemas/user.schema';

export interface SafeUserResponse {
  id: string;
  profileId: string;
  registerAs: RegisterAsEnum;
  countryCode?: string;
  phoneNumber?: string;
  accountNumber?: string;
  email?: string;
  isPhoneVerified: boolean;
  isEmailVerified: boolean;
  agreedToTerms: boolean;
  agreedToTermsAt: Date;
  nickName?: string;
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
 * Handles user registration, password hashing, profile ID generation, and JWT issuance.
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

    const profileIdResult = await this.generateUniqueProfileId();
    if (!profileIdResult.success || !profileIdResult.data) {
      return { success: false, message: profileIdResult.message };
    }

    const saltRounds = this.configService.get<number>('jwt.bcryptSaltRounds') ?? 10;
    const hashedPassword = dto.password ? await bcrypt.hash(dto.password, saltRounds) : undefined;
    const isPhone = dto.registerAs === RegisterAsEnum.PHONE;

    let createdUser: UserDocument;
    try {
      createdUser = await this.userModel.create({
        profileId: profileIdResult.data,
        registerAs: dto.registerAs,
        countryCode: isPhone ? dto.countryCode : undefined,
        phoneNumber: isPhone ? dto.phoneNumber : undefined,
        accountNumber: !isPhone ? dto.accountNumber : undefined,
        email: dto.email,
        password: hashedPassword,
        isPhoneVerified: isPhone && Boolean(dto.verificationCode),
        isEmailVerified: false,
        agreedToTerms: dto.agreedToTerms,
        agreedToTermsAt: new Date(),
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
      profileId: createdUser.profileId,
      registerAs: createdUser.registerAs,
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

    if (dto.registerAs === RegisterAsEnum.ACCOUNT && dto.accountNumber) {
      const existingAccount = await this.userModel.exists({ accountNumber: dto.accountNumber }).exec();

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

  private async generateUniqueProfileId(): Promise<ServiceResponse<string>> {
    for (let attempt = 0; attempt < 5; attempt++) {
      const candidate = String(randomInt(10000000, 99999999));
      const exists = await this.userModel.exists({ profileId: candidate }).exec();
      if (!exists) {
        return { success: true, message: '', data: candidate };
      }
    }

    return { success: false, message: messages.PROFILE_ID_GENERATION_FAILED };
  }

  private toSafeUser(user: UserDocument): SafeUserResponse {
    const timestamps = user as unknown as {
      createdAt?: Date;
      updatedAt?: Date;
    };

    return {
      id: user._id.toString(),
      profileId: user.profileId,
      registerAs: user.registerAs,
      countryCode: user.countryCode,
      phoneNumber: user.phoneNumber,
      accountNumber: user.accountNumber,
      email: user.email,
      isPhoneVerified: user.isPhoneVerified,
      isEmailVerified: user.isEmailVerified,
      agreedToTerms: user.agreedToTerms,
      agreedToTermsAt: user.agreedToTermsAt,
      nickName: user.nickName,
      dateOfBirth: user.dateOfBirth,
      socialAccounts: user.socialAccounts ?? {},
      profilePic: user.profilePic,
      createdAt: timestamps.createdAt,
      updatedAt: timestamps.updatedAt,
    };
  }
}
