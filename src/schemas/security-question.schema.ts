import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { HydratedDocument } from 'mongoose';

export type SecurityQuestionDocument = HydratedDocument<SecurityQuestion>;

/**
 * Master list of security recovery questions stored in the "security_questions" collection.
 */
@Schema({ timestamps: true, collection: 'security_questions' })
export class SecurityQuestion {
  @Prop({ type: String, required: true, unique: true, trim: true })
  question!: string;

  @Prop({ type: Number, default: 0, required: true })
  sortOrder!: number;

  @Prop({ type: Boolean, default: true, required: true })
  isActive!: boolean;
}

export const SecurityQuestionSchema = SchemaFactory.createForClass(SecurityQuestion);

SecurityQuestionSchema.index({ isActive: 1, sortOrder: 1 });
