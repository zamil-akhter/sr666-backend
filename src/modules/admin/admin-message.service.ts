import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Types } from 'mongoose';
import type { Model } from 'mongoose';
import { RoleEnum } from 'src/common/helpers/enum';
import { messages } from 'src/common/helpers/messages';
import { AuditLog } from 'src/schemas/audit-log.schema';
import type { AuditLogDocument } from 'src/schemas/audit-log.schema';
import { MessageCenter } from 'src/schemas/message-center.schema';
import type { MessageCenterDocument } from 'src/schemas/message-center.schema';
import { UserMessage } from 'src/schemas/user-message.schema';
import type { UserMessageDocument } from 'src/schemas/user-message.schema';
import type { CreateAdminMessageDto, GetAdminMessagesQueryDto, UpdateAdminMessageDto } from './dto/admin-message.dto';

interface MessageTimestampFields {
  createdAt?: Date;
  updatedAt?: Date;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function formatCreator(user: unknown): string | undefined {
  if (!user || typeof user !== 'object') return undefined;
  const candidate = user as { nickName?: string; accountId?: string; countryCode?: string; phoneNumber?: string; email?: string };
  if (candidate.nickName) return candidate.nickName;
  if (candidate.accountId) return candidate.accountId;
  if (candidate.phoneNumber) {
    return candidate.countryCode ? `${candidate.countryCode}-${candidate.phoneNumber}` : candidate.phoneNumber;
  }
  return candidate.email;
}

function serializeMessage(doc: MessageCenterDocument & MessageTimestampFields, readCount = 0) {
  return {
    id: doc._id.toString(),
    type: doc.type,
    title: doc.title,
    body: doc.body,
    isPinned: doc.isPinned,
    isActive: doc.isActive,
    startsAt: doc.startsAt?.toISOString() ?? null,
    endsAt: doc.endsAt?.toISOString() ?? null,
    readCount,
    createdBy: doc.createdBy ? (doc.createdBy instanceof Types.ObjectId ? doc.createdBy.toString() : undefined) : undefined,
    createdByLabel: formatCreator(doc.createdBy),
    createdAt: doc.createdAt?.toISOString(),
    updatedAt: doc.updatedAt?.toISOString(),
  };
}

/**
 * Admin service managing Message Center announcements (NEWS, NOTICE, MARQUEE),
 * pin states, visibility, scheduling, and read analytics.
 */
@Injectable()
export class AdminMessageService {
  constructor(
    @InjectModel(MessageCenter.name)
    private readonly messageModel: Model<MessageCenterDocument>,
    @InjectModel(UserMessage.name)
    private readonly userMessageModel: Model<UserMessageDocument>,
    @InjectModel(AuditLog.name)
    private readonly auditLogModel: Model<AuditLogDocument>,
  ) {}

  async createMessage(adminId: string, dto: CreateAdminMessageDto) {
    const startsAt = dto.startsAt ? new Date(dto.startsAt) : undefined;
    const endsAt = dto.endsAt ? new Date(dto.endsAt) : undefined;
    if (startsAt && endsAt && endsAt <= startsAt) {
      return { success: false, message: messages.INVALID_MESSAGE_SCHEDULE };
    }

    const created = await this.messageModel.create({
      type: dto.type,
      title: dto.title.trim(),
      body: dto.body.trim(),
      isPinned: dto.isPinned ?? false,
      isActive: dto.isActive ?? true,
      startsAt,
      endsAt,
      createdBy: new Types.ObjectId(adminId),
    });

    const data = serializeMessage(created, 0);
    await this.auditLogModel.create({
      actorId: new Types.ObjectId(adminId),
      actorRole: RoleEnum.ADMIN,
      action: 'MESSAGE_CREATED',
      targetType: 'MessageCenter',
      targetId: created._id,
      after: data,
    });

    return {
      success: true,
      message: messages.MESSAGE_CREATED_SUCCESSFULLY,
      data,
    };
  }

  async listMessages(query: GetAdminMessagesQueryDto) {
    const limit = Math.min(Math.max(query.limit ?? 20, 1), 100);
    const filter: Record<string, unknown> = {};

    if (query.type) filter.type = query.type;
    if (typeof query.isPinned === 'boolean') filter.isPinned = query.isPinned;
    if (typeof query.isActive === 'boolean') filter.isActive = query.isActive;
    if (query.search?.trim()) {
      const pattern = new RegExp(escapeRegex(query.search.trim()), 'i');
      filter.$or = [{ title: pattern }, { body: pattern }];
    }
    if (query.cursor && isValidObjectId(query.cursor)) {
      filter._id = { $lt: new Types.ObjectId(query.cursor) };
    }

    const docs = await this.messageModel
      .find(filter)
      .sort({ isPinned: -1, createdAt: -1, _id: -1 })
      .limit(limit + 1)
      .populate('createdBy', 'nickName accountId countryCode phoneNumber email');

    const hasNextPage = docs.length > limit;
    const pageDocs = hasNextPage ? docs.slice(0, limit) : docs;
    const messageIds = pageDocs.map((doc) => doc._id);

    const readCounts = messageIds.length > 0 ? await this.userMessageModel.aggregate<{ _id: Types.ObjectId; count: number }>([{ $match: { messageId: { $in: messageIds }, isRead: true } }, { $group: { _id: '$messageId', count: { $sum: 1 } } }]) : [];
    const readCountMap = new Map(readCounts.map((row) => [row._id.toString(), row.count]));

    const items = pageDocs.map((doc) => serializeMessage(doc, readCountMap.get(doc._id.toString()) ?? 0));
    const nextCursor = hasNextPage ? pageDocs[pageDocs.length - 1]._id.toString() : null;

    return {
      success: true,
      message: messages.MESSAGES_FETCHED_SUCCESSFULLY,
      data: {
        items,
        pagination: {
          limit,
          nextCursor,
          hasNextPage,
        },
      },
    };
  }

  async getMessageById(id: string) {
    if (!isValidObjectId(id)) {
      return { success: false, message: messages.INVALID_MESSAGE_ID };
    }

    const doc = await this.messageModel.findById(id).populate('createdBy', 'nickName accountId countryCode phoneNumber email');
    if (!doc) {
      return { success: false, message: messages.MESSAGE_NOT_FOUND };
    }

    const readCount = await this.userMessageModel.countDocuments({ messageId: doc._id, isRead: true });

    return {
      success: true,
      message: messages.MESSAGE_FETCHED_SUCCESSFULLY,
      data: serializeMessage(doc, readCount),
    };
  }

  async updateMessage(adminId: string, id: string, dto: UpdateAdminMessageDto) {
    if (!isValidObjectId(id)) {
      return { success: false, message: messages.INVALID_MESSAGE_ID };
    }

    const existing = await this.messageModel.findById(id);
    if (!existing) {
      return { success: false, message: messages.MESSAGE_NOT_FOUND };
    }

    const nextStartsAt = dto.startsAt === undefined ? existing.startsAt : dto.startsAt === null ? undefined : new Date(dto.startsAt);
    const nextEndsAt = dto.endsAt === undefined ? existing.endsAt : dto.endsAt === null ? undefined : new Date(dto.endsAt);

    if (nextStartsAt && nextEndsAt && nextEndsAt <= nextStartsAt) {
      return { success: false, message: messages.INVALID_MESSAGE_SCHEDULE };
    }

    const before = serializeMessage(existing, 0);

    if (dto.type !== undefined) existing.type = dto.type;
    if (dto.title !== undefined) existing.title = dto.title.trim();
    if (dto.body !== undefined) existing.body = dto.body.trim();
    if (dto.isPinned !== undefined) existing.isPinned = dto.isPinned;
    if (dto.isActive !== undefined) existing.isActive = dto.isActive;
    existing.startsAt = nextStartsAt;
    existing.endsAt = nextEndsAt;

    await existing.save();
    const readCount = await this.userMessageModel.countDocuments({ messageId: existing._id, isRead: true });
    const after = serializeMessage(existing, readCount);

    await this.auditLogModel.create({
      actorId: new Types.ObjectId(adminId),
      actorRole: RoleEnum.ADMIN,
      action: 'MESSAGE_UPDATED',
      targetType: 'MessageCenter',
      targetId: existing._id,
      before,
      after,
    });

    return {
      success: true,
      message: messages.MESSAGE_UPDATED_SUCCESSFULLY,
      data: after,
    };
  }

  async togglePin(adminId: string, id: string, isPinned: boolean) {
    if (!isValidObjectId(id)) {
      return { success: false, message: messages.INVALID_MESSAGE_ID };
    }

    const existing = await this.messageModel.findById(id);
    if (!existing) {
      return { success: false, message: messages.MESSAGE_NOT_FOUND };
    }

    const previousPin = existing.isPinned;
    existing.isPinned = isPinned;
    await existing.save();

    const readCount = await this.userMessageModel.countDocuments({ messageId: existing._id, isRead: true });
    await this.auditLogModel.create({
      actorId: new Types.ObjectId(adminId),
      actorRole: RoleEnum.ADMIN,
      action: 'MESSAGE_PIN_TOGGLED',
      targetType: 'MessageCenter',
      targetId: existing._id,
      before: { isPinned: previousPin },
      after: { isPinned },
    });

    return {
      success: true,
      message: messages.MESSAGE_PIN_UPDATED_SUCCESSFULLY,
      data: serializeMessage(existing, readCount),
    };
  }

  async toggleStatus(adminId: string, id: string, isActive: boolean) {
    if (!isValidObjectId(id)) {
      return { success: false, message: messages.INVALID_MESSAGE_ID };
    }

    const existing = await this.messageModel.findById(id);
    if (!existing) {
      return { success: false, message: messages.MESSAGE_NOT_FOUND };
    }

    const previousStatus = existing.isActive;
    existing.isActive = isActive;
    await existing.save();

    const readCount = await this.userMessageModel.countDocuments({ messageId: existing._id, isRead: true });
    await this.auditLogModel.create({
      actorId: new Types.ObjectId(adminId),
      actorRole: RoleEnum.ADMIN,
      action: 'MESSAGE_STATUS_TOGGLED',
      targetType: 'MessageCenter',
      targetId: existing._id,
      before: { isActive: previousStatus },
      after: { isActive },
    });

    return {
      success: true,
      message: messages.MESSAGE_STATUS_UPDATED_SUCCESSFULLY,
      data: serializeMessage(existing, readCount),
    };
  }

  async deleteMessage(adminId: string, id: string) {
    if (!isValidObjectId(id)) {
      return { success: false, message: messages.INVALID_MESSAGE_ID };
    }

    const existing = await this.messageModel.findByIdAndDelete(id);
    if (!existing) {
      return { success: false, message: messages.MESSAGE_NOT_FOUND };
    }

    // Cascade-delete user message state records to prevent orphan documents.
    await this.userMessageModel.deleteMany({ messageId: existing._id });

    await this.auditLogModel.create({
      actorId: new Types.ObjectId(adminId),
      actorRole: RoleEnum.ADMIN,
      action: 'MESSAGE_DELETED',
      targetType: 'MessageCenter',
      targetId: existing._id,
      before: serializeMessage(existing, 0),
    });

    return {
      success: true,
      message: messages.MESSAGE_DELETED_SUCCESSFULLY,
      data: { id },
    };
  }
}
