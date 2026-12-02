import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { HydratedDocument } from 'mongoose';
import { BannerActionTypeEnum } from 'src/common/helpers/enum';

export type BannerDocument = HydratedDocument<Banner>;

/**
 * Homepage carousel banners stored in the "banners" collection.
 */
@Schema({ timestamps: true, collection: 'banners' })
export class Banner {
  @Prop({ type: String, required: true, trim: true })
  title!: string;

  @Prop({ type: String, trim: true })
  subtitle?: string;

  @Prop({ type: String, required: true, trim: true })
  imageUrl!: string;

  @Prop({ type: String, trim: true })
  mobileImageUrl?: string;

  @Prop({
    type: String,
    enum: Object.values(BannerActionTypeEnum),
    default: BannerActionTypeEnum.NONE,
    required: true,
  })
  actionType!: BannerActionTypeEnum;

  @Prop({ type: String, trim: true })
  actionValue?: string;

  @Prop({ type: Number, default: 0, required: true })
  sortOrder!: number;

  @Prop({ type: Date })
  startsAt?: Date;

  @Prop({ type: Date })
  endsAt?: Date;

  @Prop({ type: Boolean, default: true, required: true })
  isActive!: boolean;
}

export const BannerSchema = SchemaFactory.createForClass(Banner);

BannerSchema.index({ isActive: 1, sortOrder: 1 });
