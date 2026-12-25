import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Types } from 'mongoose';
import type { Model } from 'mongoose';
import { RoleEnum } from 'src/common/helpers/enum';
import { messages } from 'src/common/helpers/messages';
import { AuditLog } from 'src/schemas/audit-log.schema';
import type { AuditLogDocument } from 'src/schemas/audit-log.schema';
import { SupportChannel } from 'src/schemas/support-channel.schema';
import type { SupportChannelDocument } from 'src/schemas/support-channel.schema';
import type { CreateSupportChannelDto, GetAdminSupportChannelsQueryDto, ReorderSupportChannelsDto, UpdateSupportChannelDto } from './dto/support-channel.dto';

interface SupportTimestampFields {
  createdAt?: Date;
  updatedAt?: Date;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function serializeChannel(doc: SupportChannelDocument & SupportTimestampFields) {
  return {
    id: doc._id.toString(),
    platform: doc.platform,
    nickname: doc.nickname,
    handle: doc.handle,
    url: doc.url,
    isOnline: doc.isOnline,
    isActive: doc.isActive,
    sortOrder: doc.sortOrder,
    createdAt: doc.createdAt?.toISOString(),
    updatedAt: doc.updatedAt?.toISOString(),
  };
}

/**
 * Admin service managing official support channels (WhatsApp, Telegram, Facebook, Instagram).
 */
@Injectable()
export class AdminSupportChannelService {
  constructor(
    @InjectModel(SupportChannel.name)
    private readonly supportChannelModel: Model<SupportChannelDocument>,
    @InjectModel(AuditLog.name)
    private readonly auditLogModel: Model<AuditLogDocument>,
  ) {}

  async listChannels(query: GetAdminSupportChannelsQueryDto) {
    const filter: Record<string, unknown> = {};
    if (query.platform) filter.platform = query.platform;
    if (typeof query.isOnline === 'boolean') filter.isOnline = query.isOnline;
    if (typeof query.isActive === 'boolean') filter.isActive = query.isActive;
    if (query.search?.trim()) {
      const pattern = new RegExp(escapeRegex(query.search.trim()), 'i');
      filter.$or = [{ nickname: pattern }, { handle: pattern }, { url: pattern }];
    }

    const docs = await this.supportChannelModel.find(filter).sort({ sortOrder: 1, createdAt: 1 });

    return {
      success: true,
      message: messages.SUPPORT_CHANNELS_FETCHED_SUCCESSFULLY,
      data: { items: docs.map(serializeChannel) },
    };
  }

  async getChannelById(id: string) {
    if (!isValidObjectId(id)) {
      return { success: false, message: messages.INVALID_SUPPORT_CHANNEL_ID };
    }

    const doc = await this.supportChannelModel.findById(id);
    if (!doc) {
      return { success: false, message: messages.SUPPORT_CHANNEL_NOT_FOUND };
    }

    return {
      success: true,
      message: messages.SUPPORT_CHANNEL_FETCHED_SUCCESSFULLY,
      data: serializeChannel(doc),
    };
  }

  async createChannel(adminId: string, dto: CreateSupportChannelDto) {
    const created = await this.supportChannelModel.create({
      platform: dto.platform,
      nickname: dto.nickname.trim(),
      handle: dto.handle.trim(),
      url: dto.url.trim(),
      isOnline: dto.isOnline ?? true,
      isActive: dto.isActive ?? true,
      sortOrder: dto.sortOrder ?? 0,
    });

    const data = serializeChannel(created);
    await this.auditLogModel.create({
      actorId: new Types.ObjectId(adminId),
      actorRole: RoleEnum.ADMIN,
      action: 'SUPPORT_CHANNEL_CREATED',
      targetType: 'SupportChannel',
      targetId: created._id,
      after: data,
    });

    return {
      success: true,
      message: messages.SUPPORT_CHANNEL_CREATED_SUCCESSFULLY,
      data,
    };
  }

  async updateChannel(adminId: string, id: string, dto: UpdateSupportChannelDto) {
    if (!isValidObjectId(id)) {
      return { success: false, message: messages.INVALID_SUPPORT_CHANNEL_ID };
    }

    const existing = await this.supportChannelModel.findById(id);
    if (!existing) {
      return { success: false, message: messages.SUPPORT_CHANNEL_NOT_FOUND };
    }

    const before = serializeChannel(existing);

    if (dto.platform !== undefined) existing.platform = dto.platform;
    if (dto.nickname !== undefined) existing.nickname = dto.nickname.trim();
    if (dto.handle !== undefined) existing.handle = dto.handle.trim();
    if (dto.url !== undefined) existing.url = dto.url.trim();
    if (dto.isOnline !== undefined) existing.isOnline = dto.isOnline;
    if (dto.isActive !== undefined) existing.isActive = dto.isActive;
    if (dto.sortOrder !== undefined) existing.sortOrder = dto.sortOrder;

    await existing.save();
    const after = serializeChannel(existing);

    await this.auditLogModel.create({
      actorId: new Types.ObjectId(adminId),
      actorRole: RoleEnum.ADMIN,
      action: 'SUPPORT_CHANNEL_UPDATED',
      targetType: 'SupportChannel',
      targetId: existing._id,
      before,
      after,
    });

    return {
      success: true,
      message: messages.SUPPORT_CHANNEL_UPDATED_SUCCESSFULLY,
      data: after,
    };
  }

  async toggleOnline(adminId: string, id: string, isOnline: boolean) {
    if (!isValidObjectId(id)) {
      return { success: false, message: messages.INVALID_SUPPORT_CHANNEL_ID };
    }

    const existing = await this.supportChannelModel.findById(id);
    if (!existing) {
      return { success: false, message: messages.SUPPORT_CHANNEL_NOT_FOUND };
    }

    const previous = existing.isOnline;
    existing.isOnline = isOnline;
    await existing.save();

    await this.auditLogModel.create({
      actorId: new Types.ObjectId(adminId),
      actorRole: RoleEnum.ADMIN,
      action: 'SUPPORT_CHANNEL_ONLINE_TOGGLED',
      targetType: 'SupportChannel',
      targetId: existing._id,
      before: { isOnline: previous },
      after: { isOnline },
    });

    return {
      success: true,
      message: messages.SUPPORT_CHANNEL_ONLINE_UPDATED_SUCCESSFULLY,
      data: serializeChannel(existing),
    };
  }

  async toggleStatus(adminId: string, id: string, isActive: boolean) {
    if (!isValidObjectId(id)) {
      return { success: false, message: messages.INVALID_SUPPORT_CHANNEL_ID };
    }

    const existing = await this.supportChannelModel.findById(id);
    if (!existing) {
      return { success: false, message: messages.SUPPORT_CHANNEL_NOT_FOUND };
    }

    const previous = existing.isActive;
    existing.isActive = isActive;
    await existing.save();

    await this.auditLogModel.create({
      actorId: new Types.ObjectId(adminId),
      actorRole: RoleEnum.ADMIN,
      action: 'SUPPORT_CHANNEL_STATUS_TOGGLED',
      targetType: 'SupportChannel',
      targetId: existing._id,
      before: { isActive: previous },
      after: { isActive },
    });

    return {
      success: true,
      message: messages.SUPPORT_CHANNEL_STATUS_UPDATED_SUCCESSFULLY,
      data: serializeChannel(existing),
    };
  }

  async reorderChannels(adminId: string, dto: ReorderSupportChannelsDto) {
    const uniqueIds = Array.from(new Set(dto.orderedIds));
    const ops = uniqueIds.map((id, index) => ({
      updateOne: {
        filter: { _id: new Types.ObjectId(id) },
        update: { $set: { sortOrder: index } },
      },
    }));

    if (ops.length > 0) {
      await this.supportChannelModel.bulkWrite(ops);
    }

    await this.auditLogModel.create({
      actorId: new Types.ObjectId(adminId),
      actorRole: RoleEnum.ADMIN,
      action: 'SUPPORT_CHANNELS_REORDERED',
      targetType: 'SupportChannel',
      after: { orderedIds: uniqueIds },
    });

    const docs = await this.supportChannelModel.find().sort({ sortOrder: 1, createdAt: 1 });
    return {
      success: true,
      message: messages.SUPPORT_CHANNELS_REORDERED_SUCCESSFULLY,
      data: { items: docs.map(serializeChannel) },
    };
  }

  async deleteChannel(adminId: string, id: string) {
    if (!isValidObjectId(id)) {
      return { success: false, message: messages.INVALID_SUPPORT_CHANNEL_ID };
    }

    const existing = await this.supportChannelModel.findByIdAndDelete(id);
    if (!existing) {
      return { success: false, message: messages.SUPPORT_CHANNEL_NOT_FOUND };
    }

    await this.auditLogModel.create({
      actorId: new Types.ObjectId(adminId),
      actorRole: RoleEnum.ADMIN,
      action: 'SUPPORT_CHANNEL_DELETED',
      targetType: 'SupportChannel',
      targetId: existing._id,
      before: serializeChannel(existing),
    });

    return {
      success: true,
      message: messages.SUPPORT_CHANNEL_DELETED_SUCCESSFULLY,
      data: { id },
    };
  }
}
