import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import * as bcrypt from 'bcrypt';
import { Types } from 'mongoose';
import type { Model, QueryFilter } from 'mongoose';
import { DisplayNamePreferenceEnum, FeedbackStatusEnum, RegisterAsEnum, RoleEnum, ThemePreferenceEnum } from 'src/common/helpers/enum';
import { messages } from 'src/common/helpers/messages';
import type { RegisterData, SafeUserResponse, ServiceResponse } from 'src/modules/auth/auth.service';
import type { LoginDto } from 'src/modules/auth/dto/login.dto';
import { RewardFeedback } from 'src/schemas/reward-feedback.schema';
import type { RewardFeedbackDocument } from 'src/schemas/reward-feedback.schema';
import { User } from 'src/schemas/user.schema';
import type { UserDocument } from 'src/schemas/user.schema';
import type { GetAdminFeedbacksQueryDto, ReviewFeedbackDto } from './dto/admin-feedback.dto';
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

export interface AdminFeedbackUserSummary {
  id: string;
  accountId?: string;
  countryCode?: string;
  phoneNumber?: string;
  email?: string;
  nickName?: string;
}

export interface AdminFeedbackResponse {
  id: string;
  userId: string;
  user?: AdminFeedbackUserSummary;
  type: string;
  content: string;
  attachments: RewardFeedbackDocument['attachments'];
  status: FeedbackStatusEnum;
  rewardAmount: string;
  isRewardClaimed: boolean;
  claimedAt?: Date;
  adminNote?: string;
  reviewedBy?: string;
  reviewer?: AdminFeedbackUserSummary;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface PaginatedAdminFeedbacksData {
  items: AdminFeedbackResponse[];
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
    @InjectModel(RewardFeedback.name) private readonly feedbackModel: Model<RewardFeedbackDocument>,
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

    // Always pin ADMIN account(s) at the top of page 1 when not filtered to a single role.
    if (!query.role) {
      const userFilter: QueryFilter<UserDocument> = {
        ...filter,
        role: RoleEnum.USER,
      };

      const adminDocs = !query.cursor
        ? await this.userModel
            .find({ ...filter, role: RoleEnum.ADMIN })
            .sort({ _id: -1 })
            .exec()
        : [];

      const userLimit = Math.max(1, limit - adminDocs.length);
      const userDocs = await this.userModel
        .find(userFilter)
        .sort({ _id: -1 })
        .limit(userLimit + 1)
        .exec();

      const hasNextPage = userDocs.length > userLimit;
      const pageUserDocs = hasNextPage ? userDocs.slice(0, userLimit) : userDocs;
      const pageDocs = [...adminDocs, ...pageUserDocs];
      const nextCursor = hasNextPage && pageUserDocs.length > 0 ? pageUserDocs[pageUserDocs.length - 1]._id.toString() : null;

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

  async getFeedbacks(query: GetAdminFeedbacksQueryDto): Promise<ServiceResponse<PaginatedAdminFeedbacksData>> {
    const limit = query.limit ?? 20;
    const filter: QueryFilter<RewardFeedbackDocument> = {};

    if (query.cursor) {
      filter._id = { $lt: new Types.ObjectId(query.cursor) };
    }
    if (query.status) {
      filter.status = query.status;
    }
    if (query.type) {
      filter.type = query.type;
    }
    if (query.search) {
      const regex = new RegExp(escapeRegex(query.search), 'i');
      filter.$or = [{ content: regex }, { adminNote: regex }];
    }

    const docs = await this.feedbackModel
      .find(filter)
      .sort({ _id: -1 })
      .limit(limit + 1)
      .populate('userId', 'accountId countryCode phoneNumber email nickName')
      .populate('reviewedBy', 'accountId countryCode phoneNumber email nickName')
      .exec();

    const hasNextPage = docs.length > limit;
    const pageDocs = hasNextPage ? docs.slice(0, limit) : docs;
    const nextCursor = hasNextPage && pageDocs.length > 0 ? pageDocs[pageDocs.length - 1]._id.toString() : null;

    return {
      success: true,
      message: messages.FEEDBACKS_FETCHED_SUCCESSFULLY,
      data: {
        items: pageDocs.map((doc) => this.toAdminFeedback(doc)),
        pagination: { limit, nextCursor, hasNextPage },
      },
    };
  }

  async getFeedbackById(feedbackId: string): Promise<ServiceResponse<AdminFeedbackResponse>> {
    if (!Types.ObjectId.isValid(feedbackId)) {
      return { success: false, message: messages.INVALID_FEEDBACK_ID };
    }

    const doc = await this.feedbackModel.findById(new Types.ObjectId(feedbackId)).populate('userId', 'accountId countryCode phoneNumber email nickName').populate('reviewedBy', 'accountId countryCode phoneNumber email nickName').exec();

    if (!doc) {
      return { success: false, message: messages.FEEDBACK_NOT_FOUND };
    }

    return {
      success: true,
      message: messages.FEEDBACK_FETCHED_SUCCESSFULLY,
      data: this.toAdminFeedback(doc),
    };
  }

  async reviewFeedback(adminId: string, feedbackId: string, dto: ReviewFeedbackDto): Promise<ServiceResponse<AdminFeedbackResponse>> {
    if (!Types.ObjectId.isValid(feedbackId)) {
      return { success: false, message: messages.INVALID_FEEDBACK_ID };
    }

    const existing = await this.feedbackModel.findById(new Types.ObjectId(feedbackId)).exec();
    if (!existing) {
      return { success: false, message: messages.FEEDBACK_NOT_FOUND };
    }

    if (existing.isRewardClaimed) {
      return { success: false, message: messages.FEEDBACK_ALREADY_CLAIMED_CANNOT_MODIFY };
    }

    const rewardValue = dto.status === FeedbackStatusEnum.ADOPTED ? Math.max(0, dto.rewardAmount ?? Number(existing.rewardAmount?.toString() ?? '0')) : 0;

    const updated = await this.feedbackModel
      .findByIdAndUpdate(
        existing._id,
        {
          $set: {
            status: dto.status,
            rewardAmount: Types.Decimal128.fromString(rewardValue.toFixed(2)),
            adminNote: dto.adminNote !== undefined ? dto.adminNote.trim() : existing.adminNote,
            reviewedBy: new Types.ObjectId(adminId),
          },
        },
        { returnDocument: 'after' },
      )
      .populate('userId', 'accountId countryCode phoneNumber email nickName')
      .populate('reviewedBy', 'accountId countryCode phoneNumber email nickName')
      .exec();

    if (!updated) {
      return { success: false, message: messages.FEEDBACK_NOT_FOUND };
    }

    return {
      success: true,
      message: messages.FEEDBACK_REVIEWED_SUCCESSFULLY,
      data: this.toAdminFeedback(updated),
    };
  }

  private toUserSummary(value: unknown): AdminFeedbackUserSummary | undefined {
    if (!value || typeof value !== 'object' || !('_id' in value)) {
      return undefined;
    }
    const user = value as { _id: Types.ObjectId; accountId?: string; countryCode?: string; phoneNumber?: string; email?: string; nickName?: string };
    return {
      id: user._id.toString(),
      accountId: user.accountId,
      countryCode: user.countryCode,
      phoneNumber: user.phoneNumber,
      email: user.email,
      nickName: user.nickName,
    };
  }

  private toAdminFeedback(doc: RewardFeedbackDocument): AdminFeedbackResponse {
    const timestamps = doc as unknown as { createdAt?: Date; updatedAt?: Date };
    const populatedUser = this.toUserSummary(doc.userId);
    const populatedReviewer = this.toUserSummary(doc.reviewedBy);
    return {
      id: doc._id.toString(),
      userId: populatedUser ? populatedUser.id : doc.userId.toString(),
      user: populatedUser,
      type: doc.type,
      content: doc.content,
      attachments: doc.attachments ?? [],
      status: doc.status,
      rewardAmount: doc.rewardAmount ? doc.rewardAmount.toString() : '0',
      isRewardClaimed: doc.isRewardClaimed,
      claimedAt: doc.claimedAt,
      adminNote: doc.adminNote,
      reviewedBy: populatedReviewer ? populatedReviewer.id : doc.reviewedBy ? doc.reviewedBy.toString() : undefined,
      reviewer: populatedReviewer,
      createdAt: timestamps.createdAt,
      updatedAt: timestamps.updatedAt,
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
