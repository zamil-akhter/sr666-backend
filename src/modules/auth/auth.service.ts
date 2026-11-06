import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import * as bcrypt from 'bcrypt';
import { randomInt } from 'crypto';
import type { Model } from 'mongoose';
import { User } from '../../schemas';
import type { SocialAccounts, UserDocument } from '../../schemas';
import type { RegisterDto } from './dto/register.dto';
import { RegisterAs } from 'src/common/enum';

export interface SafeUserResponse {
  id: string;
  profileId: string;
  registerAs: RegisterAs;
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

export interface RegisterResponse {
  message: string;
  accessToken: string;
  user: SafeUserResponse;
}

interface MongoDuplicateKeyError {
  code?: number;
  keyPattern?: Record<string, unknown>;
}

function isDuplicateKeyError(error: unknown): error is MongoDuplicateKeyError {
  return (
    typeof error === 'object' &&
    error !== null &&
    (error as MongoDuplicateKeyError).code === 11000
  );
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

  async register(dto: RegisterDto): Promise<RegisterResponse> {
    this.validateMethodRules(dto);

    await this.assertNoDuplicates(dto);

    const saltRounds =
      this.configService.get<number>('jwt.bcryptSaltRounds') ?? 10;
    const hashedPassword = dto.password
      ? await bcrypt.hash(dto.password, saltRounds)
      : undefined;

    const profileId = await this.generateUniqueProfileId();
    const isPhone = dto.registerAs === RegisterAs.PHONE;

    let createdUser: UserDocument;
    try {
      createdUser = await this.userModel.create({
        profileId,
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
        throw new ConflictException(
          duplicateField
            ? `A user with this ${duplicateField} already exists.`
            : 'A user with the provided details already exists.',
        );
      }
      throw error;
    }

    const accessToken = await this.jwtService.signAsync({
      sub: createdUser._id.toString(),
      profileId: createdUser.profileId,
      registerAs: createdUser.registerAs,
    });

    return {
      message: 'Registration successful.',
      accessToken,
      user: this.toSafeUser(createdUser),
    };
  }

  private validateMethodRules(dto: RegisterDto): void {
    if (dto.registerAs === RegisterAs.PHONE) {
      if (!dto.password && !dto.verificationCode) {
        throw new BadRequestException(
          'Either password or verificationCode is required when registering with a phone number.',
        );
      }
      return;
    }

    if (dto.verificationCode) {
      throw new BadRequestException(
        'verificationCode is only supported when registerAs is "phone".',
      );
    }

    if (!dto.password) {
      throw new BadRequestException(
        'password is required when registering with an account.',
      );
    }
  }

  private async assertNoDuplicates(dto: RegisterDto): Promise<void> {
    if (
      dto.registerAs === RegisterAs.PHONE &&
      dto.countryCode &&
      dto.phoneNumber
    ) {
      const existingPhone = await this.userModel
        .exists({
          countryCode: dto.countryCode,
          phoneNumber: dto.phoneNumber,
        })
        .exec();

      if (existingPhone) {
        throw new ConflictException(
          'An account with this phone number already exists.',
        );
      }
    }

    if (dto.registerAs === RegisterAs.ACCOUNT && dto.accountNumber) {
      const existingAccount = await this.userModel
        .exists({ accountNumber: dto.accountNumber })
        .exec();

      if (existingAccount) {
        throw new ConflictException('This accountNumber is already taken.');
      }
    }

    if (dto.email) {
      const existingEmail = await this.userModel
        .exists({ email: dto.email })
        .exec();

      if (existingEmail) {
        throw new ConflictException(
          'An account with this email address already exists.',
        );
      }
    }
  }

  private async generateUniqueProfileId(): Promise<string> {
    for (let attempt = 0; attempt < 5; attempt++) {
      const candidate = String(randomInt(10000000, 99999999));
      const exists = await this.userModel
        .exists({ profileId: candidate })
        .exec();
      if (!exists) {
        return candidate;
      }
    }

    throw new ConflictException(
      'Unable to generate a unique profile ID. Please try again.',
    );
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
