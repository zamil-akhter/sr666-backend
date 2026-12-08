import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Schema as MongooseSchema, Types } from 'mongoose';
import type { HydratedDocument } from 'mongoose';
import { RoleEnum } from 'src/common/helpers/enum';
import { User } from './user.schema';

export type AuditLogDocument = HydratedDocument<AuditLog>;

/**
 * Immutable audit trail of administrative and sensitive security actions stored in "audit_logs".
 */
@Schema({ timestamps: { createdAt: true, updatedAt: false }, collection: 'audit_logs' })
export class AuditLog {
  @Prop({ type: Types.ObjectId, ref: User.name, required: true, index: true })
  actorId!: Types.ObjectId;

  @Prop({ type: String, enum: Object.values(RoleEnum), required: true })
  actorRole!: RoleEnum;

  @Prop({ type: String, required: true, trim: true, index: true })
  action!: string;

  @Prop({ type: String, trim: true })
  targetType?: string;

  @Prop({ type: Types.ObjectId })
  targetId?: Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.Mixed })
  before?: Record<string, unknown>;

  @Prop({ type: MongooseSchema.Types.Mixed })
  after?: Record<string, unknown>;

  @Prop({ type: String, trim: true })
  ipAddress?: string;

  @Prop({ type: String, trim: true })
  userAgent?: string;
}

export const AuditLogSchema = SchemaFactory.createForClass(AuditLog);

AuditLogSchema.index({ targetType: 1, targetId: 1, createdAt: -1 });
AuditLogSchema.index({ createdAt: -1 });
