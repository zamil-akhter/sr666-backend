import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import * as bcrypt from 'bcrypt';
import { randomUUID } from 'crypto';
import type { Request } from 'express';
import { Types } from 'mongoose';
import type { Model } from 'mongoose';
import type { LoginDto } from './dto/login.dto';
import type { RegisterDto } from './dto/register.dto';
import { DeviceTypeEnum, DisplayNamePreferenceEnum, RegisterAsEnum, RoleEnum, ThemePreferenceEnum } from 'src/common/helpers/enum';
import { messages } from 'src/common/helpers/messages';
import { enrichSessionGeo, parseDurationToMs, parseSessionMetadata } from 'src/common/helpers/session-metadata';
import { UserSession } from 'src/schemas/user-session.schema';
import type { UserSessionDocument } from 'src/schemas/user-session.schema';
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

export interface SafeSessionResponse {
  id: string;
  userId: string;
  deviceId?: string;
  clientName?: string;
  clientVersion?: string;
  deviceType: DeviceTypeEnum;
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
  loginAt: Date;
  lastActiveAt: Date;
  expiresAt: Date;
  revokedAt?: Date;
  revokeReason?: string;
  isActive: boolean;
  isCurrentDevice: boolean;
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
    @InjectModel(UserSession.name) private readonly userSessionModel: Model<UserSessionDocument>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async register(dto: RegisterDto, req?: Request): Promise<ServiceResponse<RegisterData>> {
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

    const session = await this.createSession(createdUser._id, req);

    const accessToken = await this.jwtService.signAsync({
      sub: createdUser._id.toString(),
      registerAs: createdUser.registerAs,
      role: createdUser.role,
      sessionId: session._id.toString(),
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

  async login(dto: LoginDto, req?: Request): Promise<ServiceResponse<RegisterData>> {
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

    // Check role after verifying password so callers cannot enumerate admin accounts.
    if (user.role !== RoleEnum.USER) {
      return { success: false, message: messages.FORBIDDEN };
    }

    const session = await this.createSession(user._id, req);

    const accessToken = await this.jwtService.signAsync({
      sub: user._id.toString(),
      registerAs: user.registerAs,
      role: user.role,
      sessionId: session._id.toString(),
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

  async getSessions(userId: string, currentSessionId?: string): Promise<ServiceResponse<SafeSessionResponse[]>> {
    const now = new Date();

    if (currentSessionId && Types.ObjectId.isValid(currentSessionId)) {
      await this.userSessionModel.updateOne({ _id: new Types.ObjectId(currentSessionId), userId: new Types.ObjectId(userId) }, { $set: { lastActiveAt: now } }).exec();
    }

    const sessions = await this.userSessionModel
      .find({
        userId: new Types.ObjectId(userId),
        isActive: true,
        revokedAt: { $exists: false },
        expiresAt: { $gt: now },
      })
      .sort({ lastActiveAt: -1 })
      .exec();

    return {
      success: true,
      message: messages.SESSIONS_FETCHED_SUCCESSFULLY,
      data: sessions.map((session) => this.toSafeSession(session, currentSessionId)),
    };
  }

  async getSessionById(userId: string, sessionId: string, currentSessionId?: string): Promise<ServiceResponse<SafeSessionResponse>> {
    if (!Types.ObjectId.isValid(sessionId)) {
      return { success: false, message: messages.SESSION_NOT_FOUND };
    }

    const session = await this.userSessionModel
      .findOne({
        _id: new Types.ObjectId(sessionId),
        userId: new Types.ObjectId(userId),
      })
      .exec();

    if (!session) {
      return { success: false, message: messages.SESSION_NOT_FOUND };
    }

    return {
      success: true,
      message: messages.SESSION_FETCHED_SUCCESSFULLY,
      data: this.toSafeSession(session, currentSessionId),
    };
  }

  async revokeSession(userId: string, sessionId: string, currentSessionId?: string): Promise<ServiceResponse<{ id: string; isCurrentDevice: boolean }>> {
    if (!Types.ObjectId.isValid(sessionId)) {
      return { success: false, message: messages.SESSION_NOT_FOUND };
    }

    const updated = await this.userSessionModel
      .findOneAndUpdate(
        {
          _id: new Types.ObjectId(sessionId),
          userId: new Types.ObjectId(userId),
          isActive: true,
          revokedAt: { $exists: false },
        },
        {
          $set: {
            isActive: false,
            revokedAt: new Date(),
            revokeReason: 'user_logout',
          },
        },
        { returnDocument: 'after' },
      )
      .exec();

    if (!updated) {
      return { success: false, message: messages.SESSION_NOT_FOUND };
    }

    return {
      success: true,
      message: messages.SESSION_REVOKED_SUCCESSFULLY,
      data: {
        id: updated._id.toString(),
        isCurrentDevice: Boolean(currentSessionId && updated._id.toString() === currentSessionId),
      },
    };
  }

  async revokeAllSessions(userId: string): Promise<ServiceResponse<{ revokedCount: number }>> {
    const result = await this.userSessionModel
      .updateMany(
        {
          userId: new Types.ObjectId(userId),
          isActive: true,
          revokedAt: { $exists: false },
        },
        {
          $set: {
            isActive: false,
            revokedAt: new Date(),
            revokeReason: 'user_logout_all',
          },
        },
      )
      .exec();

    return {
      success: true,
      message: messages.ALL_SESSIONS_REVOKED_SUCCESSFULLY,
      data: {
        revokedCount: result.modifiedCount,
      },
    };
  }

  private async createSession(userId: Types.ObjectId, req?: Request): Promise<UserSessionDocument> {
    const parsedMetadata = parseSessionMetadata(req);
    const metadata = await enrichSessionGeo(parsedMetadata);
    const expiresIn = this.configService.get<string>('jwt.expiresIn') ?? '365d';
    const now = new Date();
    const expiresAt = new Date(now.getTime() + parseDurationToMs(expiresIn));

    return this.userSessionModel.create({
      userId,
      ...metadata,
      deviceId: metadata.deviceId ?? randomUUID(),
      refreshTokenId: randomUUID(),
      loginAt: now,
      lastActiveAt: now,
      expiresAt,
      isActive: true,
      isCurrentDevice: false,
    });
  }

  private toSafeSession(session: UserSessionDocument, currentSessionId?: string): SafeSessionResponse {
    const timestamps = session as unknown as {
      createdAt?: Date;
      updatedAt?: Date;
    };
    const id = session._id.toString();

    return {
      id,
      userId: session.userId.toString(),
      deviceId: session.deviceId,
      clientName: session.clientName,
      clientVersion: session.clientVersion,
      deviceType: session.deviceType,
      deviceBrand: session.deviceBrand,
      deviceModel: session.deviceModel,
      browserName: session.browserName,
      browserVersion: session.browserVersion,
      browserEngine: session.browserEngine,
      operatingSystem: session.operatingSystem,
      osVersion: session.osVersion,
      userAgent: session.userAgent,
      screenResolution: session.screenResolution,
      language: session.language,
      timezone: session.timezone,
      connectionType: session.connectionType,
      ipAddress: session.ipAddress,
      country: session.country,
      countryCode: session.countryCode,
      state: session.state,
      city: session.city,
      region: session.region,
      latitude: session.latitude,
      longitude: session.longitude,
      loginAt: session.loginAt,
      lastActiveAt: session.lastActiveAt,
      expiresAt: session.expiresAt,
      revokedAt: session.revokedAt,
      revokeReason: session.revokeReason,
      isActive: session.isActive,
      isCurrentDevice: Boolean(currentSessionId && id === currentSessionId),
      createdAt: timestamps.createdAt,
      updatedAt: timestamps.updatedAt,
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
