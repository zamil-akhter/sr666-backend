import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import type { HydratedDocument } from 'mongoose';
import { MessageCenterTypeEnum } from 'src/common/helpers/enum';
import { User } from './user.schema';

export type MessageCenterDocument = HydratedDocument<MessageCenter>;

/**
 * News, notices, and marquee announcements stored in the "messages_center" collection.
 */
@Schema({ timestamps: true, collection: 'messages_center' })
export class MessageCenter {
  @Prop({ type: String, enum: Object.values(MessageCenterTypeEnum), required: true, index: true })
  type!: MessageCenterTypeEnum;

  @Prop({ type: String, required: true, trim: true })
  title!: string;

  @Prop({ type: String, required: true, trim: true })
  body!: string;

  @Prop({ type: Boolean, default: false, required: true })
  isPinned!: boolean;

  @Prop({ type: Boolean, default: true, required: true })
  isActive!: boolean;

  @Prop({ type: Date })
  startsAt?: Date;

  @Prop({ type: Date })
  endsAt?: Date;

  @Prop({ type: Types.ObjectId, ref: User.name })
  createdBy?: Types.ObjectId;
}

export const MessageCenterSchema = SchemaFactory.createForClass(MessageCenter);

MessageCenterSchema.index({ type: 1, isActive: 1, isPinned: -1, createdAt: -1 });
