import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { HydratedDocument } from 'mongoose';
import { SupportPlatformEnum } from 'src/common/helpers/enum';

export type SupportChannelDocument = HydratedDocument<SupportChannel>;

/**
 * Official social support channels stored in the "support_channels" collection.
 */
@Schema({ timestamps: true, collection: 'support_channels' })
export class SupportChannel {
  @Prop({ type: String, enum: Object.values(SupportPlatformEnum), required: true, index: true })
  platform!: SupportPlatformEnum;

  @Prop({ type: String, required: true, trim: true })
  nickname!: string;

  @Prop({ type: String, required: true, trim: true })
  handle!: string;

  @Prop({ type: String, required: true, trim: true })
  url!: string;

  @Prop({ type: Boolean, default: true, required: true })
  isOnline!: boolean;

  @Prop({ type: Boolean, default: true, required: true })
  isActive!: boolean;

  @Prop({ type: Number, default: 0, required: true })
  sortOrder!: number;
}

export const SupportChannelSchema = SchemaFactory.createForClass(SupportChannel);

SupportChannelSchema.index({ isActive: 1, sortOrder: 1 });
