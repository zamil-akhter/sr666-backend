import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Types } from 'mongoose';
import type { Model } from 'mongoose';
import { messages } from 'src/common/helpers/messages';
import { AuditLog } from 'src/schemas/audit-log.schema';
import type { AuditLogDocument } from 'src/schemas/audit-log.schema';
import { User } from 'src/schemas/user.schema';
import type { UserDocument } from 'src/schemas/user.schema';
import type { GetAdminAuditLogsQueryDto } from './dto/audit-log.dto';

interface TimestampFields {
  createdAt?: Date;
}

interface ActorLean {
  _id: Types.ObjectId;
  nickName?: string;
  accountId?: string;
  countryCode?: string;
  phoneNumber?: string;
  email?: string;
}

const REDACTED_KEYS = new Set(['password', 'passwordhash', 'withdrawalpassword', 'withdrawalpasswordhash', 'totpsecretencrypted', 'totpbackupcodeshash', 'refreshtokenid', 'securityanswer', 'code', 'otp']);

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function sanitizeSnapshot(value: unknown): unknown {
  if (value === null || value === undefined) return value;
  if (Array.isArray(value)) return value.map(sanitizeSnapshot);
  if (typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (REDACTED_KEYS.has(k.toLowerCase())) {
        out[k] = '[REDACTED]';
      } else {
        out[k] = sanitizeSnapshot(v);
      }
    }
    return out;
  }
  return value;
}

function formatActorLabel(actor?: ActorLean): string {
  if (!actor) return 'System / Unknown';
  if (actor.nickName) return actor.nickName;
  if (actor.accountId) return actor.accountId;
  if (actor.phoneNumber) return `${actor.countryCode ?? ''}-${actor.phoneNumber}`;
  if (actor.email) return actor.email;
  return actor._id.toString();
}

function serializeAuditLog(doc: AuditLogDocument & TimestampFields, actorMap: Map<string, ActorLean>) {
  const actorIdStr = doc.actorId.toString();
  const actor = actorMap.get(actorIdStr);
  return {
    id: doc._id.toString(),
    actorId: actorIdStr,
    actorLabel: formatActorLabel(actor),
    actorEmail: actor?.email,
    actorRole: doc.actorRole,
    action: doc.action,
    targetType: doc.targetType ?? 'System',
    targetId: doc.targetId ? doc.targetId.toString() : undefined,
    before: doc.before ? (sanitizeSnapshot(doc.before) as Record<string, unknown>) : undefined,
    after: doc.after ? (sanitizeSnapshot(doc.after) as Record<string, unknown>) : undefined,
    ipAddress: doc.ipAddress,
    userAgent: doc.userAgent,
    createdAt: doc.createdAt?.toISOString(),
  };
}

/**
 * Admin read-only service exposing immutable audit logs with cursor pagination,
 * actor lookups, secret redaction, and KPI summary stats.
 */
@Injectable()
export class AdminAuditLogService {
  constructor(
    @InjectModel(AuditLog.name)
    private readonly auditLogModel: Model<AuditLogDocument>,
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
  ) {}

  private async loadActorMap(actorIds: Types.ObjectId[]): Promise<Map<string, ActorLean>> {
    const map = new Map<string, ActorLean>();
    const uniqueHex = Array.from(new Set(actorIds.map((id) => id.toString()))).filter(isValidObjectId);
    if (uniqueHex.length === 0) return map;

    const users = await this.userModel
      .find({ _id: { $in: uniqueHex.map((id) => new Types.ObjectId(id)) } })
      .select('nickName accountId countryCode phoneNumber email')
      .lean<ActorLean[]>();

    for (const user of users) {
      map.set(user._id.toString(), user);
    }
    return map;
  }

  async getSummary() {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const sevenDaysAgo = new Date(now.getTime() - 7 * 86400000);

    const [totalLogs, todayLogs, last7DaysLogs, actorIds, distinctActions, distinctTargetTypes] = await Promise.all([
      this.auditLogModel.countDocuments(),
      this.auditLogModel.countDocuments({ createdAt: { $gte: startOfToday } }),
      this.auditLogModel.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
      this.auditLogModel.distinct('actorId'),
      this.auditLogModel.distinct('action'),
      this.auditLogModel.distinct('targetType'),
    ]);

    return {
      success: true,
      message: messages.AUDIT_LOG_SUMMARY_FETCHED_SUCCESSFULLY,
      data: {
        totalLogs,
        todayLogs,
        last7DaysLogs,
        uniqueActors: actorIds.length,
        actions: distinctActions.filter((a): a is string => Boolean(a)).sort(),
        targetTypes: distinctTargetTypes.filter((t): t is string => Boolean(t)).sort(),
      },
    };
  }

  async listAuditLogs(query: GetAdminAuditLogsQueryDto) {
    const limit = Math.min(100, Math.max(1, query.limit ?? 25));
    const filter: Record<string, unknown> = {};

    if (query.action?.trim()) {
      filter.action = query.action.trim();
    }
    if (query.targetType?.trim()) {
      filter.targetType = query.targetType.trim();
    }
    if (query.actorRole) {
      filter.actorRole = query.actorRole;
    }

    if (query.from || query.to) {
      const range: Record<string, Date> = {};
      if (query.from) range.$gte = new Date(query.from);
      if (query.to) {
        const endDate = new Date(query.to);
        if (query.to.length <= 10) {
          endDate.setHours(23, 59, 59, 999);
        }
        range.$lte = endDate;
      }
      filter.createdAt = range;
    }

    if (query.search?.trim()) {
      const raw = query.search.trim();
      const pattern = new RegExp(escapeRegex(raw), 'i');
      const orClauses: Record<string, unknown>[] = [{ action: pattern }, { targetType: pattern }, { ipAddress: pattern }];
      if (isValidObjectId(raw)) {
        orClauses.push({ targetId: new Types.ObjectId(raw) }, { actorId: new Types.ObjectId(raw) });
      }
      filter.$or = orClauses;
    }

    if (query.cursor && isValidObjectId(query.cursor)) {
      filter._id = { $lt: new Types.ObjectId(query.cursor) };
    }

    const docs = await this.auditLogModel
      .find(filter)
      .sort({ _id: -1 })
      .limit(limit + 1);

    const hasNextPage = docs.length > limit;
    const pageDocs = hasNextPage ? docs.slice(0, limit) : docs;
    const nextCursor = hasNextPage ? pageDocs[pageDocs.length - 1]._id.toString() : null;

    const actorMap = await this.loadActorMap(pageDocs.map((d) => d.actorId));

    return {
      success: true,
      message: messages.AUDIT_LOGS_FETCHED_SUCCESSFULLY,
      data: {
        items: pageDocs.map((doc) => serializeAuditLog(doc, actorMap)),
        pagination: {
          limit,
          nextCursor,
          hasNextPage,
        },
      },
    };
  }

  async getAuditLogById(id: string) {
    if (!isValidObjectId(id)) {
      return { success: false, message: messages.INVALID_AUDIT_LOG_ID };
    }

    const doc = await this.auditLogModel.findById(id);
    if (!doc) {
      return { success: false, message: messages.AUDIT_LOG_NOT_FOUND };
    }

    const actorMap = await this.loadActorMap([doc.actorId]);

    return {
      success: true,
      message: messages.AUDIT_LOG_FETCHED_SUCCESSFULLY,
      data: serializeAuditLog(doc, actorMap),
    };
  }
}
