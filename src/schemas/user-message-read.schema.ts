import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import type { HydratedDocument } from 'mongoose';
import { MessageCenter } from './message-center.schema';
import { User } from './user.schema';

export type UserMessageReadDocument = HydratedDocument<UserMessageRead>;

/**
 * Tracks which Message Center announcements each user has read in the "user_message_reads" collection.
 */
@Schema({ timestamps: false, collection: 'user_message_reads' })
export class UserMessageRead {
  @Prop({ type: Types.ObjectId, ref: User.name, required: true, index: true })
  userId!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: MessageCenter.name, required: true })
  messageId!: Types.ObjectId;

  @Prop({ type: Date, default: () => new Date(), required: true })
  readAt!: Date;
}

export const UserMessageReadSchema = SchemaFactory.createForClass(UserMessageRead);

UserMessageReadSchema.index({ userId: 1, messageId: 1 }, { unique: true });
