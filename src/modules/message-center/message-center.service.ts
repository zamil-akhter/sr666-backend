import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Types } from 'mongoose';
import type { Model } from 'mongoose';
import { MessageCenterTypeEnum } from 'src/common/helpers/enum';
import { messages } from 'src/common/helpers/messages';
import { MessageCenter } from 'src/schemas/message-center.schema';
import type { MessageCenterDocument } from 'src/schemas/message-center.schema';
import { UserMessage } from 'src/schemas/user-message.schema';
import type { UserMessageDocument } from 'src/schemas/user-message.schema';
import type { GetMessagesQueryDto } from './dto/message-center.dto';

interface MessageTimestampFields {
  createdAt?: Date;
  updatedAt?: Date;
}

interface UserMessageState {
  isRead: boolean;
  isArchived: boolean;
  isDeleted: boolean;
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

function serializeUserMessage(doc: MessageCenterDocument & MessageTimestampFields, state: Pick<UserMessageState, 'isRead' | 'isArchived'>) {
  return {
    id: doc._id.toString(),
    type: doc.type,
    title: doc.title,
    body: doc.body,
    isPinned: doc.isPinned,
    startsAt: doc.startsAt?.toISOString() ?? null,
    endsAt: doc.endsAt?.toISOString() ?? null,
    isRead: state.isRead,
    isArchived: state.isArchived,
    createdAt: doc.createdAt?.toISOString(),
    updatedAt: doc.updatedAt?.toISOString(),
  };
}

/**
 * User-facing Message Center service backed by the unified UserMessage schema
 * handling per-user read, archive/unarchive, and soft-delete states.
 */
@Injectable()
export class MessageCenterService {
  constructor(
    @InjectModel(MessageCenter.name)
    private readonly messageModel: Model<MessageCenterDocument>,
    @InjectModel(UserMessage.name)
    private readonly userMessageModel: Model<UserMessageDocument>,
  ) {}

  async listMessages(query: GetMessagesQueryDto, userId?: string) {
    const now = new Date();
    const limit = Math.min(Math.max(query.limit ?? 20, 1), 100);
    const wantArchived = Boolean(query.archived);
    const filter = buildActiveScheduleFilter(now, query.type);

    if (query.search?.trim()) {
      const pattern = new RegExp(escapeRegex(query.search.trim()), 'i');
      (filter.$and as Record<string, unknown>[]).push({ $or: [{ title: pattern }, { body: pattern }] });
    }

    if (wantArchived && !userId) {
      return {
        success: true,
        message: messages.MESSAGES_FETCHED_SUCCESSFULLY,
        data: { items: [], pagination: { limit, nextCursor: null, hasNextPage: false } },
      };
    }

    const stateMap = new Map<string, UserMessageState>();

    if (userId) {
      const userObjId = new Types.ObjectId(userId);
      const userStates = await this.userMessageModel.find({ userId: userObjId }).select('messageId isRead isArchived isDeleted').lean();

      const excludedIds: Types.ObjectId[] = [];
      const archivedIds: Types.ObjectId[] = [];

      for (const row of userStates) {
        const key = row.messageId.toString();
        stateMap.set(key, {
          isRead: Boolean(row.isRead),
          isArchived: Boolean(row.isArchived),
          isDeleted: Boolean(row.isDeleted),
        });
        if (row.isDeleted) {
          excludedIds.push(row.messageId);
        } else if (row.isArchived) {
          archivedIds.push(row.messageId);
        }
      }

      if (wantArchived) {
        filter._id = { $in: archivedIds };
      } else {
        const notIn = [...excludedIds, ...archivedIds];
        if (notIn.length > 0) {
          filter._id = { $nin: notIn };
        }
      }
    }

    if (query.cursor && isValidObjectId(query.cursor)) {
      const cursorCond = { $lt: new Types.ObjectId(query.cursor) };
      if (filter._id && typeof filter._id === 'object') {
        filter._id = { ...(filter._id as Record<string, unknown>), ...cursorCond };
      } else {
        filter._id = cursorCond;
      }
    }

    const docs = await this.messageModel
      .find(filter)
      .sort({ isPinned: -1, createdAt: -1, _id: -1 })
      .limit(limit + 1);

    const hasNextPage = docs.length > limit;
    const pageDocs = hasNextPage ? docs.slice(0, limit) : docs;

    const items = pageDocs.map((doc) => {
      const st = stateMap.get(doc._id.toString());
      return serializeUserMessage(doc, {
        isRead: st?.isRead ?? false,
        isArchived: st?.isArchived ?? false,
      });
    });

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

    const states = await this.userMessageModel
      .find({
        userId: new Types.ObjectId(userId),
        messageId: { $in: activeDocs.map((doc) => doc._id) },
      })
      .select('messageId isRead isArchived isDeleted')
      .lean();

    const stateMap = new Map(states.map((row) => [row.messageId.toString(), row]));

    const byType: Record<MessageCenterTypeEnum, number> = {
      [MessageCenterTypeEnum.NEWS]: 0,
      [MessageCenterTypeEnum.NOTICE]: 0,
      [MessageCenterTypeEnum.MARQUEE]: 0,
    };

    let total = 0;
    for (const doc of activeDocs) {
      const st = stateMap.get(doc._id.toString());
      // Archived and soft-deleted messages do not count toward unread inbox badges.
      if (st?.isDeleted || st?.isArchived || st?.isRead) continue;
      total += 1;
      byType[doc.type] = (byType[doc.type] ?? 0) + 1;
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
    let isArchived = false;
    if (userId) {
      const state = await this.userMessageModel
        .findOne({ userId: new Types.ObjectId(userId), messageId: doc._id })
        .select('isRead isArchived isDeleted')
        .lean();
      if (state?.isDeleted) {
        return { success: false, message: messages.MESSAGE_NOT_FOUND };
      }
      isRead = Boolean(state?.isRead);
      isArchived = Boolean(state?.isArchived);
    }

    return {
      success: true,
      message: messages.MESSAGE_FETCHED_SUCCESSFULLY,
      data: serializeUserMessage(doc, { isRead, isArchived }),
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

    await this.userMessageModel.updateOne({ userId: new Types.ObjectId(userId), messageId: new Types.ObjectId(id) }, { $set: { isRead: true, readAt: now } }, { upsert: true });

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

    await this.userMessageModel.updateOne({ userId: new Types.ObjectId(userId), messageId: new Types.ObjectId(id) }, { $set: { isRead: false }, $unset: { readAt: 1 } });

    return {
      success: true,
      message: messages.MESSAGE_MARKED_UNREAD_SUCCESSFULLY,
      data: { id, isRead: false },
    };
  }

  async archiveMessage(userId: string, id: string) {
    if (!isValidObjectId(id)) {
      return { success: false, message: messages.INVALID_MESSAGE_ID };
    }

    const now = new Date();
    const exists = await this.messageModel.exists({ _id: new Types.ObjectId(id), ...buildActiveScheduleFilter(now) });
    if (!exists) {
      return { success: false, message: messages.MESSAGE_NOT_FOUND };
    }

    await this.userMessageModel.updateOne({ userId: new Types.ObjectId(userId), messageId: new Types.ObjectId(id) }, { $set: { isArchived: true, archivedAt: now } }, { upsert: true });

    return {
      success: true,
      message: messages.MESSAGE_ARCHIVED_SUCCESSFULLY,
      data: { id, isArchived: true },
    };
  }

  async unarchiveMessage(userId: string, id: string) {
    if (!isValidObjectId(id)) {
      return { success: false, message: messages.INVALID_MESSAGE_ID };
    }

    await this.userMessageModel.updateOne({ userId: new Types.ObjectId(userId), messageId: new Types.ObjectId(id) }, { $set: { isArchived: false }, $unset: { archivedAt: 1 } });

    return {
      success: true,
      message: messages.MESSAGE_UNARCHIVED_SUCCESSFULLY,
      data: { id, isArchived: false },
    };
  }

  async deleteUserMessage(userId: string, id: string) {
    if (!isValidObjectId(id)) {
      return { success: false, message: messages.INVALID_MESSAGE_ID };
    }

    const now = new Date();
    const exists = await this.messageModel.exists({ _id: new Types.ObjectId(id) });
    if (!exists) {
      return { success: false, message: messages.MESSAGE_NOT_FOUND };
    }

    await this.userMessageModel.updateOne({ userId: new Types.ObjectId(userId), messageId: new Types.ObjectId(id) }, { $set: { isDeleted: true, deletedAt: now, isArchived: false }, $unset: { archivedAt: 1 } }, { upsert: true });

    return {
      success: true,
      message: messages.MESSAGE_USER_DELETED_SUCCESSFULLY,
      data: { id, isDeleted: true },
    };
  }

  async markAllAsRead(userId: string, type?: MessageCenterTypeEnum) {
    const now = new Date();
    const filter = buildActiveScheduleFilter(now, type);
    const activeDocs = await this.messageModel.find(filter).select('_id').lean();

    if (activeDocs.length > 0) {
      const userObjId = new Types.ObjectId(userId);
      const existing = await this.userMessageModel
        .find({ userId: userObjId, messageId: { $in: activeDocs.map((d) => d._id) } })
        .select('messageId isArchived isDeleted')
        .lean();
      const skipSet = new Set(existing.filter((row) => row.isArchived || row.isDeleted).map((row) => row.messageId.toString()));

      const eligibleDocs = activeDocs.filter((doc) => !skipSet.has(doc._id.toString()));
      if (eligibleDocs.length > 0) {
        const ops = eligibleDocs.map((doc) => ({
          updateOne: {
            filter: { userId: userObjId, messageId: doc._id },
            update: { $set: { isRead: true, readAt: now } },
            upsert: true,
          },
        }));
        await this.userMessageModel.bulkWrite(ops);
      }

      return {
        success: true,
        message: messages.ALL_MESSAGES_MARKED_READ_SUCCESSFULLY,
        data: { markedCount: eligibleDocs.length, ...(type ? { type } : {}) },
      };
    }

    return {
      success: true,
      message: messages.ALL_MESSAGES_MARKED_READ_SUCCESSFULLY,
      data: { markedCount: 0, ...(type ? { type } : {}) },
    };
  }
}
