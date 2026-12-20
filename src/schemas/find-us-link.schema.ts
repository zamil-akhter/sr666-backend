import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { HydratedDocument } from 'mongoose';
import { FindUsLinkTypeEnum } from 'src/common/helpers/enum';

export type FindUsLinkDocument = HydratedDocument<FindUsLink>;

/**
 * Official website domains and backup mirror URLs displayed inside the user "Find us" modal.
 */
@Schema({ timestamps: true, collection: 'find_us_links' })
export class FindUsLink {
  @Prop({ type: String, enum: Object.values(FindUsLinkTypeEnum), required: true, index: true })
  type!: FindUsLinkTypeEnum;

  @Prop({ type: String, trim: true, maxlength: 80 })
  label?: string;

  @Prop({ type: String, required: true, trim: true, maxlength: 240 })
  url!: string;

  @Prop({ type: Number, default: 0, required: true })
  sortOrder!: number;

  @Prop({ type: Boolean, default: true, required: true, index: true })
  isActive!: boolean;

  createdAt?: Date;
  updatedAt?: Date;
}

export const FindUsLinkSchema = SchemaFactory.createForClass(FindUsLink);

FindUsLinkSchema.index({ type: 1, isActive: 1, sortOrder: 1 });
