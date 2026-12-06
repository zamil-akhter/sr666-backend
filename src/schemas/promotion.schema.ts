import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Schema as MongooseSchema, Types } from 'mongoose';
import type { HydratedDocument } from 'mongoose';
import { PromotionRewardTypeEnum, PromotionTabTypeEnum } from 'src/common/helpers/enum';

export type PromotionDocument = HydratedDocument<Promotion>;

/**
 * Promotional campaigns and events stored in the "promotions" collection.
 */
@Schema({ timestamps: true, collection: 'promotions' })
export class Promotion {
  @Prop({ type: String, required: true, unique: true, trim: true, lowercase: true })
  slug!: string;

  @Prop({ type: String, enum: Object.values(PromotionTabTypeEnum), required: true, index: true })
  tabType!: PromotionTabTypeEnum;

  @Prop({ type: String, required: true, trim: true })
  title!: string;

  @Prop({ type: String, trim: true })
  summary?: string;

  @Prop({ type: String })
  rulesText?: string;

  @Prop({ type: String, trim: true })
  bannerUrl?: string;

  @Prop({ type: String, enum: Object.values(PromotionRewardTypeEnum), required: true })
  rewardType!: PromotionRewardTypeEnum;

  @Prop({ type: MongooseSchema.Types.Decimal128 })
  rewardAmount?: Types.Decimal128;

  @Prop({ type: Number, min: 0 })
  rewardPercent?: number;

  @Prop({ type: Date })
  startsAt?: Date;

  @Prop({ type: Date })
  endsAt?: Date;

  @Prop({ type: Boolean, default: true, required: true })
  isActive!: boolean;

  @Prop({ type: Number, default: 0, required: true })
  sortOrder!: number;
}

export const PromotionSchema = SchemaFactory.createForClass(Promotion);

PromotionSchema.index({ tabType: 1, isActive: 1, sortOrder: 1 });
