import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { HydratedDocument } from 'mongoose';

export type GameCategoryDocument = HydratedDocument<GameCategory>;

/**
 * Game category tabs stored in the "game_categories" collection.
 */
@Schema({ timestamps: true, collection: 'game_categories' })
export class GameCategory {
  @Prop({ type: String, required: true, unique: true, trim: true, lowercase: true })
  slug!: string;

  @Prop({ type: String, required: true, trim: true })
  name!: string;

  @Prop({ type: String, trim: true })
  iconKey?: string;

  @Prop({ type: Number, default: 0, required: true })
  sortOrder!: number;

  @Prop({ type: Boolean, default: true, required: true })
  isActive!: boolean;
}

export const GameCategorySchema = SchemaFactory.createForClass(GameCategory);

GameCategorySchema.index({ isActive: 1, sortOrder: 1 });
