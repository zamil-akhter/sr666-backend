import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Types } from 'mongoose';
import type { Model } from 'mongoose';
import { RoleEnum } from 'src/common/helpers/enum';
import { messages } from 'src/common/helpers/messages';
import { AuditLog } from 'src/schemas/audit-log.schema';
import type { AuditLogDocument } from 'src/schemas/audit-log.schema';
import { FindUsLink } from 'src/schemas/find-us-link.schema';
import type { FindUsLinkDocument } from 'src/schemas/find-us-link.schema';
import type { CreateFindUsLinkDto, GetAdminFindUsLinksQueryDto, ReorderFindUsLinksDto, UpdateFindUsLinkDto } from './dto/find-us-link.dto';

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function serializeLink(doc: FindUsLinkDocument) {
  return {
    id: doc._id.toString(),
    type: doc.type,
    label: doc.label ?? '',
    url: doc.url,
    sortOrder: doc.sortOrder,
    isActive: doc.isActive,
    createdAt: doc.createdAt?.toISOString(),
    updatedAt: doc.updatedAt?.toISOString(),
  };
}

/**
 * Admin service managing official website domains and backup mirror URLs.
 */
@Injectable()
export class AdminFindUsService {
  constructor(
    @InjectModel(FindUsLink.name)
    private readonly findUsLinkModel: Model<FindUsLinkDocument>,
    @InjectModel(AuditLog.name)
    private readonly auditLogModel: Model<AuditLogDocument>,
  ) {}

  async listLinks(query: GetAdminFindUsLinksQueryDto) {
    const filter: Record<string, unknown> = {};
    if (query.type) {
      filter.type = query.type;
    }
    if (typeof query.isActive === 'boolean') {
      filter.isActive = query.isActive;
    }
    if (query.search?.trim()) {
      const pattern = new RegExp(escapeRegex(query.search.trim()), 'i');
      filter.$or = [{ url: pattern }, { label: pattern }];
    }

    const docs = await this.findUsLinkModel.find(filter).sort({ type: 1, sortOrder: 1, createdAt: 1 });

    return {
      success: true,
      message: messages.FIND_US_LINKS_FETCHED_SUCCESSFULLY,
      data: {
        items: docs.map(serializeLink),
      },
    };
  }

  async createLink(adminId: string, dto: CreateFindUsLinkDto) {
    const created = await this.findUsLinkModel.create({
      type: dto.type,
      label: dto.label?.trim() || undefined,
      url: dto.url.trim(),
      sortOrder: dto.sortOrder ?? 0,
      isActive: dto.isActive ?? true,
    });

    await this.auditLogModel.create({
      actorId: new Types.ObjectId(adminId),
      actorRole: RoleEnum.ADMIN,
      action: 'FIND_US_LINK_CREATED',
      targetType: 'FindUsLink',
      targetId: created._id,
      after: serializeLink(created),
    });

    return {
      success: true,
      message: messages.FIND_US_LINK_CREATED_SUCCESSFULLY,
      data: serializeLink(created),
    };
  }

  async updateLink(adminId: string, id: string, dto: UpdateFindUsLinkDto) {
    if (!isValidObjectId(id)) {
      return { success: false, message: messages.INVALID_FIND_US_LINK_ID };
    }

    const existing = await this.findUsLinkModel.findById(id);
    if (!existing) {
      return { success: false, message: messages.FIND_US_LINK_NOT_FOUND };
    }

    const before = serializeLink(existing);

    if (dto.type !== undefined) existing.type = dto.type;
    if (dto.label !== undefined) existing.label = dto.label.trim() || undefined;
    if (dto.url !== undefined) existing.url = dto.url.trim();
    if (dto.sortOrder !== undefined) existing.sortOrder = dto.sortOrder;
    if (dto.isActive !== undefined) existing.isActive = dto.isActive;

    await existing.save();

    const after = serializeLink(existing);
    await this.auditLogModel.create({
      actorId: new Types.ObjectId(adminId),
      actorRole: RoleEnum.ADMIN,
      action: 'FIND_US_LINK_UPDATED',
      targetType: 'FindUsLink',
      targetId: existing._id,
      before,
      after,
    });

    return {
      success: true,
      message: messages.FIND_US_LINK_UPDATED_SUCCESSFULLY,
      data: after,
    };
  }

  async deleteLink(adminId: string, id: string) {
    if (!isValidObjectId(id)) {
      return { success: false, message: messages.INVALID_FIND_US_LINK_ID };
    }

    const existing = await this.findUsLinkModel.findByIdAndDelete(id);
    if (!existing) {
      return { success: false, message: messages.FIND_US_LINK_NOT_FOUND };
    }

    const before = serializeLink(existing);
    await this.auditLogModel.create({
      actorId: new Types.ObjectId(adminId),
      actorRole: RoleEnum.ADMIN,
      action: 'FIND_US_LINK_DELETED',
      targetType: 'FindUsLink',
      targetId: existing._id,
      before,
    });

    return {
      success: true,
      message: messages.FIND_US_LINK_DELETED_SUCCESSFULLY,
      data: { id },
    };
  }

  async reorderLinks(adminId: string, dto: ReorderFindUsLinksDto) {
    const uniqueIds = Array.from(new Set(dto.orderedIds));
    const ops = uniqueIds.map((id, index) => ({
      updateOne: {
        filter: { _id: new Types.ObjectId(id), type: dto.type },
        update: { $set: { sortOrder: index } },
      },
    }));

    if (ops.length > 0) {
      await this.findUsLinkModel.bulkWrite(ops);
    }

    await this.auditLogModel.create({
      actorId: new Types.ObjectId(adminId),
      actorRole: RoleEnum.ADMIN,
      action: 'FIND_US_LINKS_REORDERED',
      targetType: 'FindUsLink',
      after: { type: dto.type, orderedIds: uniqueIds },
    });

    const docs = await this.findUsLinkModel.find({ type: dto.type }).sort({ sortOrder: 1, createdAt: 1 });
    return {
      success: true,
      message: 'Order updated successfully',
      data: {
        items: docs.map(serializeLink),
      },
    };
  }
}
