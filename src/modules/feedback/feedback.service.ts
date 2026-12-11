import { mkdir, unlink, writeFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import type { Model, QueryFilter } from 'mongoose';
import { FeedbackAttachmentKindEnum, FeedbackStatusEnum, TransactionDirectionEnum, TransactionStatusEnum, TransactionTypeEnum } from 'src/common/helpers/enum';
import { messages } from 'src/common/helpers/messages';
import type { ServiceResponse } from 'src/modules/auth/auth.service';
import { RewardFeedback } from 'src/schemas/reward-feedback.schema';
import type { RewardFeedbackDocument } from 'src/schemas/reward-feedback.schema';
import { Transaction } from 'src/schemas/transaction.schema';
import type { TransactionDocument } from 'src/schemas/transaction.schema';
import { Wallet } from 'src/schemas/wallet.schema';
import type { WalletDocument } from 'src/schemas/wallet.schema';
import type { CreateFeedbackDto, GetMyFeedbacksQueryDto } from './dto/feedback.dto';

export interface UploadedFeedbackFile {
  originalname: string;
  mimetype: string;
  size: number;
  buffer?: Buffer;
  filename?: string;
  path?: string;
}

const FEEDBACK_UPLOAD_DIR = join(process.cwd(), 'uploads', 'feedback');

export interface FeedbackAttachmentResponse {
  url: string;
  kind: FeedbackAttachmentKindEnum;
  name: string;
  sizeBytes: number;
}

export interface FeedbackResponse {
  id: string;
  userId: string;
  type: string;
  content: string;
  attachments: FeedbackAttachmentResponse[];
  status: FeedbackStatusEnum;
  rewardAmount: string;
  isRewardClaimed: boolean;
  claimedAt?: Date;
  adminNote?: string;
  reviewedBy?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface PaginatedFeedbacksData {
  items: FeedbackResponse[];
  pagination: {
    limit: number;
    nextCursor: string | null;
    hasNextPage: boolean;
  };
}

export interface ClaimFeedbackRewardResponse {
  feedback: FeedbackResponse;
  creditedAmount: string;
  availableBalance: string;
  transactionReferenceId: string;
}

export const FEEDBACK_IMAGE_MAX_BYTES = 10 * 1024 * 1024;
export const FEEDBACK_VIDEO_MAX_BYTES = 20 * 1024 * 1024;
export const ALLOWED_IMAGE_MIME_TYPES = new Set(['image/png', 'image/jpeg', 'image/jpg']);
export const ALLOWED_VIDEO_MIME_TYPES = new Set(['video/mp4']);

/**
 * Handles user reward feedback uploads, submissions, reward claims, and lifecycle checks.
 */
@Injectable()
export class FeedbackService {
  constructor(
    @InjectModel(RewardFeedback.name) private readonly feedbackModel: Model<RewardFeedbackDocument>,
    @InjectModel(Wallet.name) private readonly walletModel: Model<WalletDocument>,
    @InjectModel(Transaction.name) private readonly transactionModel: Model<TransactionDocument>,
  ) {}

  async processUploadedAttachment(file: UploadedFeedbackFile | undefined): Promise<ServiceResponse<FeedbackAttachmentResponse>> {
    if (!file) {
      return { success: false, message: messages.FEEDBACK_ATTACHMENT_REQUIRED };
    }

    const isImage = ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype);
    const isVideo = ALLOWED_VIDEO_MIME_TYPES.has(file.mimetype);

    if (!isImage && !isVideo) {
      if (file.path) {
        await unlink(file.path).catch(() => undefined);
      }
      return { success: false, message: messages.FEEDBACK_ATTACHMENT_INVALID_TYPE };
    }

    const maxBytes = isImage ? FEEDBACK_IMAGE_MAX_BYTES : FEEDBACK_VIDEO_MAX_BYTES;
    if (file.size > maxBytes) {
      if (file.path) {
        await unlink(file.path).catch(() => undefined);
      }
      return { success: false, message: messages.FEEDBACK_ATTACHMENT_TOO_LARGE };
    }

    let storedFilename = file.filename;
    if (!storedFilename) {
      if (!file.buffer) {
        return { success: false, message: messages.FEEDBACK_ATTACHMENT_REQUIRED };
      }
      await mkdir(FEEDBACK_UPLOAD_DIR, { recursive: true });
      const ext = extname(file.originalname).toLowerCase() || (isImage ? '.png' : '.mp4');
      storedFilename = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}${ext}`;
      await writeFile(join(FEEDBACK_UPLOAD_DIR, storedFilename), file.buffer);
    }

    return {
      success: true,
      message: messages.FEEDBACK_UPLOADED_SUCCESSFULLY,
      data: {
        url: `/uploads/feedback/${storedFilename}`,
        kind: isImage ? FeedbackAttachmentKindEnum.IMAGE : FeedbackAttachmentKindEnum.VIDEO,
        name: file.originalname,
        sizeBytes: file.size,
      },
    };
  }

  async createFeedback(userId: string, dto: CreateFeedbackDto): Promise<ServiceResponse<FeedbackResponse>> {
    const doc = await this.feedbackModel.create({
      userId: new Types.ObjectId(userId),
      type: dto.type,
      content: dto.content.trim(),
      attachments: dto.attachments ?? [],
      status: FeedbackStatusEnum.PENDING,
      rewardAmount: Types.Decimal128.fromString('0'),
      isRewardClaimed: false,
    });

    return {
      success: true,
      message: messages.FEEDBACK_CREATED_SUCCESSFULLY,
      data: this.toFeedbackResponse(doc),
    };
  }

  async getMyFeedbacks(userId: string, query: GetMyFeedbacksQueryDto): Promise<ServiceResponse<PaginatedFeedbacksData>> {
    const limit = query.limit ?? 20;
    const filter: QueryFilter<RewardFeedbackDocument> = {
      userId: new Types.ObjectId(userId),
    };

    if (query.cursor) {
      filter._id = { $lt: new Types.ObjectId(query.cursor) };
    }

    if (query.status) {
      filter.status = query.status;
    }

    const docs = await this.feedbackModel
      .find(filter)
      .sort({ _id: -1 })
      .limit(limit + 1)
      .exec();

    const hasNextPage = docs.length > limit;
    const pageDocs = hasNextPage ? docs.slice(0, limit) : docs;
    const nextCursor = hasNextPage && pageDocs.length > 0 ? pageDocs[pageDocs.length - 1]._id.toString() : null;

    return {
      success: true,
      message: messages.FEEDBACKS_FETCHED_SUCCESSFULLY,
      data: {
        items: pageDocs.map((doc) => this.toFeedbackResponse(doc)),
        pagination: { limit, nextCursor, hasNextPage },
      },
    };
  }

  async getMyFeedbackById(userId: string, feedbackId: string): Promise<ServiceResponse<FeedbackResponse>> {
    if (!Types.ObjectId.isValid(feedbackId)) {
      return { success: false, message: messages.INVALID_FEEDBACK_ID };
    }

    const doc = await this.feedbackModel
      .findOne({
        _id: new Types.ObjectId(feedbackId),
        userId: new Types.ObjectId(userId),
      })
      .exec();

    if (!doc) {
      return { success: false, message: messages.FEEDBACK_NOT_FOUND };
    }

    return {
      success: true,
      message: messages.FEEDBACK_FETCHED_SUCCESSFULLY,
      data: this.toFeedbackResponse(doc),
    };
  }

  async claimFeedbackReward(userId: string, feedbackId: string): Promise<ServiceResponse<ClaimFeedbackRewardResponse>> {
    if (!Types.ObjectId.isValid(feedbackId)) {
      return { success: false, message: messages.INVALID_FEEDBACK_ID };
    }

    const userObjectId = new Types.ObjectId(userId);
    const feedbackObjectId = new Types.ObjectId(feedbackId);
    const existing = await this.feedbackModel.findOne({ _id: feedbackObjectId, userId: userObjectId }).exec();

    if (!existing) {
      return { success: false, message: messages.FEEDBACK_NOT_FOUND };
    }
    if (existing.status !== FeedbackStatusEnum.ADOPTED) {
      return { success: false, message: messages.FEEDBACK_NOT_ADOPTED };
    }
    if (existing.isRewardClaimed) {
      return { success: false, message: messages.FEEDBACK_REWARD_ALREADY_CLAIMED };
    }

    const rewardNumeric = Number(existing.rewardAmount?.toString() ?? '0');
    if (!Number.isFinite(rewardNumeric) || rewardNumeric <= 0) {
      return { success: false, message: messages.FEEDBACK_NO_REWARD_AMOUNT };
    }

    // Atomically mark claimed first to prevent double-claiming under concurrent requests.
    const claimed = await this.feedbackModel
      .findOneAndUpdate(
        {
          _id: feedbackObjectId,
          userId: userObjectId,
          status: FeedbackStatusEnum.ADOPTED,
          isRewardClaimed: false,
        },
        {
          $set: {
            isRewardClaimed: true,
            claimedAt: new Date(),
          },
        },
        { returnDocument: 'after' },
      )
      .exec();

    if (!claimed) {
      return { success: false, message: messages.FEEDBACK_REWARD_ALREADY_CLAIMED };
    }

    const wallet = await this.walletModel
      .findOneAndUpdate(
        { userId: userObjectId },
        {
          $setOnInsert: { userId: userObjectId },
          $inc: {
            availableBalance: existing.rewardAmount,
            totalBonusClaimed: existing.rewardAmount,
          },
        },
        { returnDocument: 'after', upsert: true },
      )
      .exec();

    const balanceAfter = Number(wallet.availableBalance.toString());
    const balanceBefore = Math.max(0, Number((balanceAfter - rewardNumeric).toFixed(2)));
    const referenceId = `FB-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

    await this.transactionModel.create({
      userId: userObjectId,
      referenceId,
      type: TransactionTypeEnum.FEEDBACK_REWARD,
      direction: TransactionDirectionEnum.CREDIT,
      amount: existing.rewardAmount,
      balanceBefore: Types.Decimal128.fromString(balanceBefore.toFixed(2)),
      balanceAfter: wallet.availableBalance,
      status: TransactionStatusEnum.COMPLETED,
      relatedId: claimed._id,
      remark: 'Reward feedback claim credited',
    });

    return {
      success: true,
      message: messages.FEEDBACK_REWARD_CLAIMED_SUCCESSFULLY,
      data: {
        feedback: this.toFeedbackResponse(claimed),
        creditedAmount: existing.rewardAmount.toString(),
        availableBalance: wallet.availableBalance.toString(),
        transactionReferenceId: referenceId,
      },
    };
  }

  async deleteMyFeedback(userId: string, feedbackId: string): Promise<ServiceResponse<undefined>> {
    if (!Types.ObjectId.isValid(feedbackId)) {
      return { success: false, message: messages.INVALID_FEEDBACK_ID };
    }

    const userObjectId = new Types.ObjectId(userId);
    const feedbackObjectId = new Types.ObjectId(feedbackId);
    const existing = await this.feedbackModel.findOne({ _id: feedbackObjectId, userId: userObjectId }).exec();

    if (!existing) {
      return { success: false, message: messages.FEEDBACK_NOT_FOUND };
    }

    if (existing.status !== FeedbackStatusEnum.PENDING) {
      return { success: false, message: messages.FEEDBACK_DELETE_PENDING_ONLY };
    }

    await this.feedbackModel.deleteOne({ _id: feedbackObjectId, userId: userObjectId }).exec();

    return {
      success: true,
      message: messages.FEEDBACK_DELETED_SUCCESSFULLY,
    };
  }

  toFeedbackResponse(doc: RewardFeedbackDocument): FeedbackResponse {
    const timestamps = doc as unknown as { createdAt?: Date; updatedAt?: Date };
    return {
      id: doc._id.toString(),
      userId: doc.userId.toString(),
      type: doc.type,
      content: doc.content,
      attachments: doc.attachments ?? [],
      status: doc.status,
      rewardAmount: doc.rewardAmount ? doc.rewardAmount.toString() : '0',
      isRewardClaimed: doc.isRewardClaimed,
      claimedAt: doc.claimedAt,
      adminNote: doc.adminNote,
      reviewedBy: doc.reviewedBy ? doc.reviewedBy.toString() : undefined,
      createdAt: timestamps.createdAt,
      updatedAt: timestamps.updatedAt,
    };
  }
}
