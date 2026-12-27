import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Types } from 'mongoose';
import type { Model } from 'mongoose';
import { RoleEnum } from 'src/common/helpers/enum';
import { messages } from 'src/common/helpers/messages';
import { AuditLog } from 'src/schemas/audit-log.schema';
import type { AuditLogDocument } from 'src/schemas/audit-log.schema';
import { Faq } from 'src/schemas/faq.schema';
import type { FaqDocument } from 'src/schemas/faq.schema';
import type { CreateFaqDto, GetAdminFaqsQueryDto, ReorderFaqsDto, UpdateFaqDto } from './dto/faq.dto';

interface TimestampFields {
  createdAt?: Date;
  updatedAt?: Date;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function serializeFaq(doc: FaqDocument & TimestampFields) {
  return {
    id: doc._id.toString(),
    category: doc.category,
    question: doc.question,
    answer: doc.answer,
    sortOrder: doc.sortOrder,
    isActive: doc.isActive,
    createdAt: doc.createdAt?.toISOString(),
    updatedAt: doc.updatedAt?.toISOString(),
  };
}

/**
 * Admin service managing Help Center FAQs added on top of frontend defaults.
 */
@Injectable()
export class AdminFaqService {
  constructor(
    @InjectModel(Faq.name)
    private readonly faqModel: Model<FaqDocument>,
    @InjectModel(AuditLog.name)
    private readonly auditLogModel: Model<AuditLogDocument>,
  ) {}

  async listFaqs(query: GetAdminFaqsQueryDto) {
    const filter: Record<string, unknown> = {};
    if (query.category) filter.category = query.category;
    if (typeof query.isActive === 'boolean') filter.isActive = query.isActive;
    if (query.search?.trim()) {
      const pattern = new RegExp(escapeRegex(query.search.trim()), 'i');
      filter.$or = [{ question: pattern }, { answer: pattern }];
    }

    const docs = await this.faqModel.find(filter).sort({ category: 1, sortOrder: 1, createdAt: 1 });

    return {
      success: true,
      message: messages.FAQS_FETCHED_SUCCESSFULLY,
      data: { items: docs.map(serializeFaq) },
    };
  }

  async getFaqById(id: string) {
    if (!isValidObjectId(id)) {
      return { success: false, message: messages.INVALID_FAQ_ID };
    }

    const doc = await this.faqModel.findById(id);
    if (!doc) {
      return { success: false, message: messages.FAQ_NOT_FOUND };
    }

    return {
      success: true,
      message: messages.FAQ_FETCHED_SUCCESSFULLY,
      data: serializeFaq(doc),
    };
  }

  async createFaq(adminId: string, dto: CreateFaqDto) {
    const created = await this.faqModel.create({
      category: dto.category,
      question: dto.question.trim(),
      answer: dto.answer.trim(),
      sortOrder: dto.sortOrder ?? 0,
      isActive: dto.isActive ?? true,
    });

    const data = serializeFaq(created);
    await this.auditLogModel.create({
      actorId: new Types.ObjectId(adminId),
      actorRole: RoleEnum.ADMIN,
      action: 'FAQ_CREATED',
      targetType: 'Faq',
      targetId: created._id,
      after: data,
    });

    return {
      success: true,
      message: messages.FAQ_CREATED_SUCCESSFULLY,
      data,
    };
  }

  async updateFaq(adminId: string, id: string, dto: UpdateFaqDto) {
    if (!isValidObjectId(id)) {
      return { success: false, message: messages.INVALID_FAQ_ID };
    }

    const existing = await this.faqModel.findById(id);
    if (!existing) {
      return { success: false, message: messages.FAQ_NOT_FOUND };
    }

    const before = serializeFaq(existing);

    if (dto.category !== undefined) existing.category = dto.category;
    if (dto.question !== undefined) existing.question = dto.question.trim();
    if (dto.answer !== undefined) existing.answer = dto.answer.trim();
    if (dto.sortOrder !== undefined) existing.sortOrder = dto.sortOrder;
    if (dto.isActive !== undefined) existing.isActive = dto.isActive;

    await existing.save();
    const after = serializeFaq(existing);

    await this.auditLogModel.create({
      actorId: new Types.ObjectId(adminId),
      actorRole: RoleEnum.ADMIN,
      action: 'FAQ_UPDATED',
      targetType: 'Faq',
      targetId: existing._id,
      before,
      after,
    });

    return {
      success: true,
      message: messages.FAQ_UPDATED_SUCCESSFULLY,
      data: after,
    };
  }

  async toggleStatus(adminId: string, id: string, isActive: boolean) {
    if (!isValidObjectId(id)) {
      return { success: false, message: messages.INVALID_FAQ_ID };
    }

    const existing = await this.faqModel.findById(id);
    if (!existing) {
      return { success: false, message: messages.FAQ_NOT_FOUND };
    }

    const previous = existing.isActive;
    existing.isActive = isActive;
    await existing.save();

    await this.auditLogModel.create({
      actorId: new Types.ObjectId(adminId),
      actorRole: RoleEnum.ADMIN,
      action: 'FAQ_STATUS_TOGGLED',
      targetType: 'Faq',
      targetId: existing._id,
      before: { isActive: previous },
      after: { isActive },
    });

    return {
      success: true,
      message: messages.FAQ_STATUS_UPDATED_SUCCESSFULLY,
      data: serializeFaq(existing),
    };
  }

  async reorderFaqs(adminId: string, dto: ReorderFaqsDto) {
    const uniqueIds = Array.from(new Set(dto.orderedIds));
    const ops = uniqueIds.map((id, index) => ({
      updateOne: {
        filter: { _id: new Types.ObjectId(id), category: dto.category },
        update: { $set: { sortOrder: index } },
      },
    }));

    if (ops.length > 0) {
      await this.faqModel.bulkWrite(ops);
    }

    await this.auditLogModel.create({
      actorId: new Types.ObjectId(adminId),
      actorRole: RoleEnum.ADMIN,
      action: 'FAQS_REORDERED',
      targetType: 'Faq',
      after: { category: dto.category, orderedIds: uniqueIds },
    });

    const docs = await this.faqModel.find({ category: dto.category }).sort({ sortOrder: 1, createdAt: 1 });
    return {
      success: true,
      message: messages.FAQS_REORDERED_SUCCESSFULLY,
      data: { items: docs.map(serializeFaq) },
    };
  }

  async deleteFaq(adminId: string, id: string) {
    if (!isValidObjectId(id)) {
      return { success: false, message: messages.INVALID_FAQ_ID };
    }

    const existing = await this.faqModel.findByIdAndDelete(id);
    if (!existing) {
      return { success: false, message: messages.FAQ_NOT_FOUND };
    }

    await this.auditLogModel.create({
      actorId: new Types.ObjectId(adminId),
      actorRole: RoleEnum.ADMIN,
      action: 'FAQ_DELETED',
      targetType: 'Faq',
      targetId: existing._id,
      before: serializeFaq(existing),
    });

    return {
      success: true,
      message: messages.FAQ_DELETED_SUCCESSFULLY,
      data: { id },
    };
  }
}
