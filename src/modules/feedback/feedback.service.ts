import { Injectable } from '@nestjs/common';
import { FeedbackAttachmentKindEnum } from 'src/common/helpers/enum';
import { messages } from 'src/common/helpers/messages';
import type { ServiceResponse } from 'src/modules/auth/auth.service';
import { unlink } from 'node:fs/promises';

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

export const FEEDBACK_IMAGE_MAX_BYTES = 10 * 1024 * 1024;
export const FEEDBACK_VIDEO_MAX_BYTES = 20 * 1024 * 1024;
export const ALLOWED_IMAGE_MIME_TYPES = new Set(['image/png', 'image/jpeg', 'image/jpg']);
export const ALLOWED_VIDEO_MIME_TYPES = new Set(['video/mp4']);

/**
 * Handles user reward feedback uploads, submissions, reward claims, and lifecycle checks.
 */
@Injectable()
export class FeedbackService {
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
}
