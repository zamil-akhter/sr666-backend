import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { HydratedDocument } from 'mongoose';
import { FaqCategoryEnum } from 'src/common/helpers/enum';

export type FaqDocument = HydratedDocument<Faq>;

/**
 * Help Center FAQ entries stored in the "faqs" collection.
 */
@Schema({ timestamps: true, collection: 'faqs' })
export class Faq {
  @Prop({ type: String, enum: Object.values(FaqCategoryEnum), required: true, index: true })
  category!: FaqCategoryEnum;

  @Prop({ type: String, required: true, trim: true })
  question!: string;

  @Prop({ type: String, required: true, trim: true })
  answer!: string;

  @Prop({ type: Number, default: 0, required: true })
  sortOrder!: number;

  @Prop({ type: Boolean, default: true, required: true })
  isActive!: boolean;
}

export const FaqSchema = SchemaFactory.createForClass(Faq);

FaqSchema.index({ category: 1, isActive: 1, sortOrder: 1 });
