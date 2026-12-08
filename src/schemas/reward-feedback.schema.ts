import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Schema as MongooseSchema, Types } from 'mongoose';
import type { HydratedDocument } from 'mongoose';
import { FeedbackAttachmentKindEnum, FeedbackStatusEnum, FeedbackTypeEnum } from 'src/common/helpers/enum';
import { User } from './user.schema';

const ZERO_DECIMAL = () => Types.Decimal128.fromString('0');

/**
 * Embedded subdocument storing uploaded image or video feedback attachments.
 */
@Schema({ _id: false })
export class FeedbackAttachment {
  @Prop({ type: String, required: true, trim: true })
  url!: string;

  @Prop({ type: String, enum: Object.values(FeedbackAttachmentKindEnum), required: true })
  kind!: FeedbackAttachmentKindEnum;

  @Prop({ type: String, required: true, trim: true })
  name!: string;

  @Prop({ type: Number, required: true, min: 0 })
  sizeBytes!: number;
}

export const FeedbackAttachmentSchema = SchemaFactory.createForClass(FeedbackAttachment);

export type RewardFeedbackDocument = HydratedDocument<RewardFeedback>;

/**
 * User feedback submissions and rewards stored in the "reward_feedbacks" collection.
 */
@Schema({ timestamps: true, collection: 'reward_feedbacks' })
export class RewardFeedback {
  @Prop({ type: Types.ObjectId, ref: User.name, required: true, index: true })
  userId!: Types.ObjectId;

  @Prop({ type: String, enum: Object.values(FeedbackTypeEnum), required: true })
  type!: FeedbackTypeEnum;

  @Prop({ type: String, required: true, trim: true, maxlength: 1000 })
  content!: string;

  @Prop({ type: [FeedbackAttachmentSchema], default: [] })
  attachments!: FeedbackAttachment[];

  @Prop({
    type: String,
    enum: Object.values(FeedbackStatusEnum),
    default: FeedbackStatusEnum.PENDING,
    required: true,
    index: true,
  })
  status!: FeedbackStatusEnum;

  @Prop({ type: MongooseSchema.Types.Decimal128, default: ZERO_DECIMAL, required: true })
  rewardAmount!: Types.Decimal128;

  @Prop({ type: Boolean, default: false, required: true })
  isRewardClaimed!: boolean;

  @Prop({ type: Date })
  claimedAt?: Date;

  @Prop({ type: String, trim: true })
  adminNote?: string;

  @Prop({ type: Types.ObjectId, ref: User.name })
  reviewedBy?: Types.ObjectId;
}

export const RewardFeedbackSchema = SchemaFactory.createForClass(RewardFeedback);

RewardFeedbackSchema.index({ userId: 1, createdAt: -1 });
RewardFeedbackSchema.index({ status: 1, createdAt: -1 });
