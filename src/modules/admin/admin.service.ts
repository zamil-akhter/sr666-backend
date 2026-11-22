import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import * as bcrypt from 'bcrypt';
import { Types } from 'mongoose';
import type { Model, QueryFilter } from 'mongoose';
import { DisplayNamePreferenceEnum, RegisterAsEnum, RoleEnum, ThemePreferenceEnum } from 'src/common/helpers/enum';
import { messages } from 'src/common/helpers/messages';
import type { RegisterData, SafeUserResponse, ServiceResponse } from 'src/modules/auth/auth.service';
import type { LoginDto } from 'src/modules/auth/dto/login.dto';
import { User } from 'src/schemas/user.schema';
import type { UserDocument } from 'src/schemas/user.schema';
import type { GetUsersQueryDto } from './dto/get-users-query.dto';

export interface CursorPaginationMeta {
  limit: number;
  nextCursor: string | null;
  hasNextPage: boolean;
}

export interface PaginatedUsersData {
  items: SafeUserResponse[];
  pagination: CursorPaginationMeta;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Administrative operations for querying and managing platform users.
 */
@Injectable()
export class AdminService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    private readonly jwtService: JwtService,
  ) {}

  async login(dto: LoginDto): Promise<ServiceResponse<RegisterData>> {
    const filter = dto.loginAs === RegisterAsEnum.PHONE ? { countryCode: dto.countryCode, phoneNumber: dto.phoneNumber } : { accountId: dto.accountId };

    const user = await this.userModel.findOne(filter).select('+password').exec();

    if (!user || !user.password) {
      return { success: false, message: messages.INVALID_CREDENTIALS };
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.password);
    if (!isPasswordValid) {
      return { success: false, message: messages.INVALID_CREDENTIALS };
    }

    // Check role after verifying password so callers cannot enumerate admin accounts.
    if (user.role !== RoleEnum.ADMIN) {
      return { success: false, message: messages.FORBIDDEN };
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

  async getUsers(query: GetUsersQueryDto): Promise<ServiceResponse<PaginatedUsersData>> {
    const limit = query.limit ?? 20;
    const filter: QueryFilter<UserDocument> = {};

    if (query.cursor) {
      filter._id = { $lt: new Types.ObjectId(query.cursor) };
    }

    if (query.registerAs) {
      filter.registerAs = query.registerAs;
    }

    if (query.role) {
      filter.role = query.role;
    }

    if (query.search) {
      const regex = new RegExp(escapeRegex(query.search), 'i');
      filter.$or = [{ accountId: regex }, { phoneNumber: regex }, { email: regex }, { nickName: regex }];
    }

    // Fetch one extra record to determine whether another page exists without a count scan.
    const docs = await this.userModel
      .find(filter)
      .sort({ _id: -1 })
      .limit(limit + 1)
      .exec();

    const hasNextPage = docs.length > limit;
    const pageDocs = hasNextPage ? docs.slice(0, limit) : docs;
    const nextCursor = hasNextPage && pageDocs.length > 0 ? pageDocs[pageDocs.length - 1]._id.toString() : null;

    return {
      success: true,
      message: messages.USERS_FETCHED_SUCCESSFULLY,
      data: {
        items: pageDocs.map((user) => this.toSafeUser(user)),
        pagination: {
          limit,
          nextCursor,
          hasNextPage,
        },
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
