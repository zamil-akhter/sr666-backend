import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import type { HydratedDocument } from 'mongoose';
import { MessageCenter } from './message-center.schema';
import { User } from './user.schema';

export type UserMessageDocument = HydratedDocument<UserMessage>;

/**
 * Unified per-user Message Center state (read, archive, and soft-delete)
 * stored in the "user_messages" collection.
 */
@Schema({ timestamps: true, collection: 'user_messages' })
export class UserMessage {
  @Prop({ type: Types.ObjectId, ref: User.name, required: true, index: true })
  userId!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: MessageCenter.name, required: true })
  messageId!: Types.ObjectId;

  @Prop({ type: Boolean, default: false, required: true })
  isRead!: boolean;

  @Prop({ type: Date })
  readAt?: Date;

  @Prop({ type: Boolean, default: false, required: true })
  isArchived!: boolean;

  @Prop({ type: Date })
  archivedAt?: Date;

  @Prop({ type: Boolean, default: false, required: true })
  isDeleted!: boolean;

  @Prop({ type: Date })
  deletedAt?: Date;
}

export const UserMessageSchema = SchemaFactory.createForClass(UserMessage);

UserMessageSchema.index({ userId: 1, messageId: 1 }, { unique: true });
UserMessageSchema.index({ userId: 1, isArchived: 1, isDeleted: 1 });
UserMessageSchema.index({ messageId: 1, isRead: 1 });
