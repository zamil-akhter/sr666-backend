import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Types } from 'mongoose';
import type { Model } from 'mongoose';
import { RoleEnum } from 'src/common/helpers/enum';
import { messages } from 'src/common/helpers/messages';
import { AuditLog } from 'src/schemas/audit-log.schema';
import type { AuditLogDocument } from 'src/schemas/audit-log.schema';
import { SecurityQuestion } from 'src/schemas/security-question.schema';
import type { SecurityQuestionDocument } from 'src/schemas/security-question.schema';
import { SecuritySettings } from 'src/schemas/security-settings.schema';
import type { SecuritySettingsDocument } from 'src/schemas/security-settings.schema';
import type { CreateSecurityQuestionDto, GetAdminSecurityQuestionsQueryDto, ReorderSecurityQuestionsDto } from './dto/security-question.dto';

interface TimestampFields {
  createdAt?: Date;
  updatedAt?: Date;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function serializeQuestion(doc: SecurityQuestionDocument & TimestampFields, usageCount: number) {
  return {
    id: doc._id.toString(),
    question: doc.question,
    sortOrder: doc.sortOrder,
    isActive: doc.isActive,
    usageCount,
    canDelete: usageCount === 0,
    isImmutable: true,
    createdAt: doc.createdAt?.toISOString(),
    updatedAt: doc.updatedAt?.toISOString(),
  };
}

/**
 * Admin service managing immutable security recovery questions.
 * Question text cannot be edited once created, and deletion is blocked if any user references the question.
 */
@Injectable()
export class AdminSecurityQuestionService {
  constructor(
    @InjectModel(SecurityQuestion.name)
    private readonly securityQuestionModel: Model<SecurityQuestionDocument>,
    @InjectModel(SecuritySettings.name)
    private readonly securitySettingsModel: Model<SecuritySettingsDocument>,
    @InjectModel(AuditLog.name)
    private readonly auditLogModel: Model<AuditLogDocument>,
  ) {}

  private async getUsageMap(questionIds: Types.ObjectId[]): Promise<Map<string, number>> {
    const map = new Map<string, number>();
    if (questionIds.length === 0) return map;

    const aggregated = await this.securitySettingsModel.aggregate<{ _id: Types.ObjectId; count: number }>([{ $match: { securityQuestionId: { $in: questionIds } } }, { $group: { _id: '$securityQuestionId', count: { $sum: 1 } } }]);

    for (const row of aggregated) {
      map.set(row._id.toString(), row.count);
    }
    return map;
  }

  async listQuestions(query: GetAdminSecurityQuestionsQueryDto) {
    const filter: Record<string, unknown> = {};
    if (typeof query.isActive === 'boolean') filter.isActive = query.isActive;
    if (query.search?.trim()) {
      filter.question = new RegExp(escapeRegex(query.search.trim()), 'i');
    }

    const docs = await this.securityQuestionModel.find(filter).sort({ sortOrder: 1, createdAt: 1 });
    const usageMap = await this.getUsageMap(docs.map((d) => d._id));

    return {
      success: true,
      message: messages.SECURITY_QUESTIONS_FETCHED_SUCCESSFULLY,
      data: {
        items: docs.map((doc) => serializeQuestion(doc, usageMap.get(doc._id.toString()) ?? 0)),
      },
    };
  }

  async getQuestionById(id: string) {
    if (!isValidObjectId(id)) {
      return { success: false, message: messages.INVALID_SECURITY_QUESTION_ID };
    }

    const doc = await this.securityQuestionModel.findById(id);
    if (!doc) {
      return { success: false, message: messages.SECURITY_QUESTION_NOT_FOUND };
    }

    const usageCount = await this.securitySettingsModel.countDocuments({
      securityQuestionId: doc._id,
    });

    return {
      success: true,
      message: messages.SECURITY_QUESTION_FETCHED_SUCCESSFULLY,
      data: serializeQuestion(doc, usageCount),
    };
  }

  async createQuestion(adminId: string, dto: CreateSecurityQuestionDto) {
    const normalized = dto.question.trim().replace(/\s+/g, ' ');
    const duplicate = await this.securityQuestionModel.findOne({
      question: new RegExp(`^${escapeRegex(normalized)}$`, 'i'),
    });

    if (duplicate) {
      return { success: false, message: messages.SECURITY_QUESTION_ALREADY_EXISTS };
    }

    const created = await this.securityQuestionModel.create({
      question: normalized,
      sortOrder: dto.sortOrder ?? 0,
      isActive: dto.isActive ?? true,
    });

    const data = serializeQuestion(created, 0);
    await this.auditLogModel.create({
      actorId: new Types.ObjectId(adminId),
      actorRole: RoleEnum.ADMIN,
      action: 'SECURITY_QUESTION_CREATED',
      targetType: 'SecurityQuestion',
      targetId: created._id,
      after: { question: data.question, sortOrder: data.sortOrder, isActive: data.isActive },
    });

    return {
      success: true,
      message: messages.SECURITY_QUESTION_CREATED_SUCCESSFULLY,
      data,
    };
  }

  async toggleStatus(adminId: string, id: string, isActive: boolean) {
    if (!isValidObjectId(id)) {
      return { success: false, message: messages.INVALID_SECURITY_QUESTION_ID };
    }

    const existing = await this.securityQuestionModel.findById(id);
    if (!existing) {
      return { success: false, message: messages.SECURITY_QUESTION_NOT_FOUND };
    }

    const previous = existing.isActive;
    existing.isActive = isActive;
    await existing.save();

    const usageCount = await this.securitySettingsModel.countDocuments({
      securityQuestionId: existing._id,
    });

    await this.auditLogModel.create({
      actorId: new Types.ObjectId(adminId),
      actorRole: RoleEnum.ADMIN,
      action: 'SECURITY_QUESTION_STATUS_TOGGLED',
      targetType: 'SecurityQuestion',
      targetId: existing._id,
      before: { isActive: previous },
      after: { isActive },
    });

    return {
      success: true,
      message: messages.SECURITY_QUESTION_STATUS_UPDATED_SUCCESSFULLY,
      data: serializeQuestion(existing, usageCount),
    };
  }

  async reorderQuestions(adminId: string, dto: ReorderSecurityQuestionsDto) {
    const uniqueIds = Array.from(new Set(dto.orderedIds));
    const ops = uniqueIds.map((id, index) => ({
      updateOne: {
        filter: { _id: new Types.ObjectId(id) },
        update: { $set: { sortOrder: index } },
      },
    }));

    if (ops.length > 0) {
      await this.securityQuestionModel.bulkWrite(ops);
    }

    await this.auditLogModel.create({
      actorId: new Types.ObjectId(adminId),
      actorRole: RoleEnum.ADMIN,
      action: 'SECURITY_QUESTIONS_REORDERED',
      targetType: 'SecurityQuestion',
      after: { orderedIds: uniqueIds },
    });

    const docs = await this.securityQuestionModel.find().sort({ sortOrder: 1, createdAt: 1 });
    const usageMap = await this.getUsageMap(docs.map((d) => d._id));

    return {
      success: true,
      message: messages.SECURITY_QUESTIONS_REORDERED_SUCCESSFULLY,
      data: {
        items: docs.map((doc) => serializeQuestion(doc, usageMap.get(doc._id.toString()) ?? 0)),
      },
    };
  }

  async deleteQuestion(adminId: string, id: string) {
    if (!isValidObjectId(id)) {
      return { success: false, message: messages.INVALID_SECURITY_QUESTION_ID };
    }

    const existing = await this.securityQuestionModel.findById(id);
    if (!existing) {
      return { success: false, message: messages.SECURITY_QUESTION_NOT_FOUND };
    }

    const usageCount = await this.securitySettingsModel.countDocuments({
      securityQuestionId: existing._id,
    });

    if (usageCount > 0) {
      return {
        success: false,
        message: `Cannot delete this security question because ${usageCount} ${usageCount === 1 ? 'user has' : 'users have'} already used it. Deactivate it instead.`,
      };
    }

    await this.securityQuestionModel.findByIdAndDelete(existing._id);

    await this.auditLogModel.create({
      actorId: new Types.ObjectId(adminId),
      actorRole: RoleEnum.ADMIN,
      action: 'SECURITY_QUESTION_DELETED',
      targetType: 'SecurityQuestion',
      targetId: existing._id,
      before: { question: existing.question, sortOrder: existing.sortOrder, isActive: existing.isActive },
    });

    return {
      success: true,
      message: messages.SECURITY_QUESTION_DELETED_SUCCESSFULLY,
      data: { id },
    };
  }
}
