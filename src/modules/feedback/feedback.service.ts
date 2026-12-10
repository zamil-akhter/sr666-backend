import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { unlink } from 'node:fs/promises';
import { Types } from 'mongoose';
import type { Model, QueryFilter } from 'mongoose';
import { FeedbackAttachmentKindEnum, FeedbackStatusEnum } from 'src/common/helpers/enum';
import { messages } from 'src/common/helpers/messages';
import type { ServiceResponse } from 'src/modules/auth/auth.service';
import { RewardFeedback } from 'src/schemas/reward-feedback.schema';
import type { RewardFeedbackDocument } from 'src/schemas/reward-feedback.schema';
import type { CreateFeedbackDto, GetMyFeedbacksQueryDto } from './dto/feedback.dto';

export interface UploadedFeedbackFile {
  originalname: string;
  mimetype: string;
  size: number;
  filename: string;
  path: string;
}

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

export const FEEDBACK_IMAGE_MAX_BYTES = 10 * 1024 * 1024;
export const FEEDBACK_VIDEO_MAX_BYTES = 20 * 1024 * 1024;
export const ALLOWED_IMAGE_MIME_TYPES = new Set(['image/png', 'image/jpeg', 'image/jpg']);
export const ALLOWED_VIDEO_MIME_TYPES = new Set(['video/mp4']);

/**
 * Handles user reward feedback uploads, submissions, reward claims, and lifecycle checks.
 */
@Injectable()
export class FeedbackService {
  constructor(@InjectModel(RewardFeedback.name) private readonly feedbackModel: Model<RewardFeedbackDocument>) {}

  async processUploadedAttachment(file: UploadedFeedbackFile | undefined): Promise<ServiceResponse<FeedbackAttachmentResponse>> {
    if (!file) {
      return { success: false, message: messages.FEEDBACK_ATTACHMENT_REQUIRED };
    }

    const isImage = ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype);
    const isVideo = ALLOWED_VIDEO_MIME_TYPES.has(file.mimetype);

    if (!isImage && !isVideo) {
      await unlink(file.path).catch(() => undefined);
      return { success: false, message: messages.FEEDBACK_ATTACHMENT_INVALID_TYPE };
    }

    const maxBytes = isImage ? FEEDBACK_IMAGE_MAX_BYTES : FEEDBACK_VIDEO_MAX_BYTES;
    if (file.size > maxBytes) {
      await unlink(file.path).catch(() => undefined);
      return { success: false, message: messages.FEEDBACK_ATTACHMENT_TOO_LARGE };
    }

    return {
      success: true,
      message: messages.FEEDBACK_UPLOADED_SUCCESSFULLY,
      data: {
        url: `/uploads/feedback/${file.filename}`,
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
