import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Types } from 'mongoose';
import type { Model } from 'mongoose';
import { MessageCenterTypeEnum } from 'src/common/helpers/enum';
import { messages } from 'src/common/helpers/messages';
import { MessageCenter } from 'src/schemas/message-center.schema';
import type { MessageCenterDocument } from 'src/schemas/message-center.schema';
import { UserMessageRead } from 'src/schemas/user-message-read.schema';
import type { UserMessageReadDocument } from 'src/schemas/user-message-read.schema';
import type { GetMessagesQueryDto } from './dto/message-center.dto';

interface MessageTimestampFields {
  createdAt?: Date;
  updatedAt?: Date;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildActiveScheduleFilter(now: Date, type?: MessageCenterTypeEnum): Record<string, unknown> {
  const filter: Record<string, unknown> = {
    isActive: true,
    $and: [{ $or: [{ startsAt: { $exists: false } }, { startsAt: null }, { startsAt: { $lte: now } }] }, { $or: [{ endsAt: { $exists: false } }, { endsAt: null }, { endsAt: { $gte: now } }] }],
  };
  if (type) {
    filter.type = type;
  }
  return filter;
}

function serializeUserMessage(doc: MessageCenterDocument & MessageTimestampFields, isRead: boolean) {
  return {
    id: doc._id.toString(),
    type: doc.type,
    title: doc.title,
    body: doc.body,
    isPinned: doc.isPinned,
    startsAt: doc.startsAt?.toISOString() ?? null,
    endsAt: doc.endsAt?.toISOString() ?? null,
    isRead,
    createdAt: doc.createdAt?.toISOString(),
    updatedAt: doc.updatedAt?.toISOString(),
  };
}

/**
 * User-facing Message Center service serving active/scheduled announcements
 * with optional per-user read status and unread badges.
 */
@Injectable()
export class MessageCenterService {
  constructor(
    @InjectModel(MessageCenter.name)
    private readonly messageModel: Model<MessageCenterDocument>,
    @InjectModel(UserMessageRead.name)
    private readonly userMessageReadModel: Model<UserMessageReadDocument>,
  ) {}

  async listMessages(query: GetMessagesQueryDto, userId?: string) {
    const now = new Date();
    const limit = Math.min(Math.max(query.limit ?? 20, 1), 100);
    const filter = buildActiveScheduleFilter(now, query.type);

    if (query.search?.trim()) {
      const pattern = new RegExp(escapeRegex(query.search.trim()), 'i');
      (filter.$and as Record<string, unknown>[]).push({ $or: [{ title: pattern }, { body: pattern }] });
    }

    if (query.cursor && isValidObjectId(query.cursor)) {
      filter._id = { $lt: new Types.ObjectId(query.cursor) };
    }

    const docs = await this.messageModel
      .find(filter)
      .sort({ isPinned: -1, createdAt: -1, _id: -1 })
      .limit(limit + 1);

    const hasNextPage = docs.length > limit;
    const pageDocs = hasNextPage ? docs.slice(0, limit) : docs;

    let readSet = new Set<string>();
    if (userId && pageDocs.length > 0) {
      const reads = await this.userMessageReadModel
        .find({
          userId: new Types.ObjectId(userId),
          messageId: { $in: pageDocs.map((doc) => doc._id) },
        })
        .select('messageId')
        .lean();
      readSet = new Set(reads.map((row) => row.messageId.toString()));
    }

    const items = pageDocs.map((doc) => serializeUserMessage(doc, readSet.has(doc._id.toString())));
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

  async getUnreadCount(userId: string) {
    const now = new Date();
    const activeFilter = buildActiveScheduleFilter(now);

    const activeDocs = await this.messageModel.find(activeFilter).select('_id type').lean();
    if (activeDocs.length === 0) {
      return {
        success: true,
        message: messages.UNREAD_COUNT_FETCHED_SUCCESSFULLY,
        data: {
          total: 0,
          byType: {
            [MessageCenterTypeEnum.NEWS]: 0,
            [MessageCenterTypeEnum.NOTICE]: 0,
            [MessageCenterTypeEnum.MARQUEE]: 0,
          },
        },
      };
    }

    const reads = await this.userMessageReadModel
      .find({
        userId: new Types.ObjectId(userId),
        messageId: { $in: activeDocs.map((doc) => doc._id) },
      })
      .select('messageId')
      .lean();
    const readSet = new Set(reads.map((row) => row.messageId.toString()));

    const byType: Record<MessageCenterTypeEnum, number> = {
      [MessageCenterTypeEnum.NEWS]: 0,
      [MessageCenterTypeEnum.NOTICE]: 0,
      [MessageCenterTypeEnum.MARQUEE]: 0,
    };

    let total = 0;
    for (const doc of activeDocs) {
      if (!readSet.has(doc._id.toString())) {
        total += 1;
        byType[doc.type] = (byType[doc.type] ?? 0) + 1;
      }
    }

    return {
      success: true,
      message: messages.UNREAD_COUNT_FETCHED_SUCCESSFULLY,
      data: { total, byType },
    };
  }

  async getMessageById(id: string, userId?: string) {
    if (!isValidObjectId(id)) {
      return { success: false, message: messages.INVALID_MESSAGE_ID };
    }

    const now = new Date();
    const filter = { _id: new Types.ObjectId(id), ...buildActiveScheduleFilter(now) };
    const doc = await this.messageModel.findOne(filter);
    if (!doc) {
      return { success: false, message: messages.MESSAGE_NOT_FOUND };
    }

    let isRead = false;
    if (userId) {
      const existingRead = await this.userMessageReadModel.exists({
        userId: new Types.ObjectId(userId),
        messageId: doc._id,
      });
      isRead = Boolean(existingRead);
    }

    return {
      success: true,
      message: messages.MESSAGE_FETCHED_SUCCESSFULLY,
      data: serializeUserMessage(doc, isRead),
    };
  }

  async markAsRead(userId: string, id: string) {
    if (!isValidObjectId(id)) {
      return { success: false, message: messages.INVALID_MESSAGE_ID };
    }

    const now = new Date();
    const exists = await this.messageModel.exists({ _id: new Types.ObjectId(id), ...buildActiveScheduleFilter(now) });
    if (!exists) {
      return { success: false, message: messages.MESSAGE_NOT_FOUND };
    }

    await this.userMessageReadModel.updateOne({ userId: new Types.ObjectId(userId), messageId: new Types.ObjectId(id) }, { $setOnInsert: { readAt: now } }, { upsert: true });

    return {
      success: true,
      message: messages.MESSAGE_MARKED_READ_SUCCESSFULLY,
      data: { id, isRead: true },
    };
  }

  async markAsUnread(userId: string, id: string) {
    if (!isValidObjectId(id)) {
      return { success: false, message: messages.INVALID_MESSAGE_ID };
    }

    await this.userMessageReadModel.deleteOne({
      userId: new Types.ObjectId(userId),
      messageId: new Types.ObjectId(id),
    });

    return {
      success: true,
      message: messages.MESSAGE_MARKED_UNREAD_SUCCESSFULLY,
      data: { id, isRead: false },
    };
  }

  async markAllAsRead(userId: string, type?: MessageCenterTypeEnum) {
    const now = new Date();
    const filter = buildActiveScheduleFilter(now, type);
    const activeDocs = await this.messageModel.find(filter).select('_id').lean();

    if (activeDocs.length > 0) {
      const userObjId = new Types.ObjectId(userId);
      const ops = activeDocs.map((doc) => ({
        updateOne: {
          filter: { userId: userObjId, messageId: doc._id },
          update: { $setOnInsert: { readAt: now } },
          upsert: true,
        },
      }));
      await this.userMessageReadModel.bulkWrite(ops);
    }

    return {
      success: true,
      message: messages.ALL_MESSAGES_MARKED_READ_SUCCESSFULLY,
      data: { markedCount: activeDocs.length, ...(type ? { type } : {}) },
    };
  }
}
