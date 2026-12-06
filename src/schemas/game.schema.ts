import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import type { HydratedDocument } from 'mongoose';
import { GameBadgeEnum } from 'src/common/helpers/enum';
import { GameCategory } from './game-category.schema';

export type GameDocument = HydratedDocument<Game>;

/**
 * Game catalog items stored in the "games" collection.
 */
@Schema({ timestamps: true, collection: 'games' })
export class Game {
  @Prop({ type: String, required: true, unique: true, trim: true })
  gameCode!: string;

  @Prop({ type: Types.ObjectId, ref: GameCategory.name, required: true, index: true })
  categoryId!: Types.ObjectId;

  @Prop({ type: String, required: true, trim: true })
  provider!: string;

  @Prop({ type: String, required: true, trim: true })
  title!: string;

  @Prop({ type: String, required: true, trim: true })
  thumbnailUrl!: string;

  @Prop({ type: String, enum: Object.values(GameBadgeEnum) })
  badge?: GameBadgeEnum;

  @Prop({ type: Number, min: 0, max: 100 })
  rtpPercent?: number;

  @Prop({ type: Boolean, default: false, required: true })
  isHot!: boolean;

  @Prop({ type: Boolean, default: false, required: true })
  isFeatured!: boolean;

  @Prop({ type: Boolean, default: true, required: true })
  isActive!: boolean;

  @Prop({ type: Number, default: 0, required: true })
  playCount!: number;

  @Prop({ type: Number, default: 0, required: true })
  sortOrder!: number;
}

export const GameSchema = SchemaFactory.createForClass(Game);

GameSchema.index({ categoryId: 1, isActive: 1, sortOrder: 1 });
GameSchema.index({ isHot: 1, isActive: 1, playCount: -1 });
