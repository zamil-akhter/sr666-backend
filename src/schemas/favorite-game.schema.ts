import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import type { HydratedDocument } from 'mongoose';
import { Game } from './game.schema';
import { User } from './user.schema';

export type FavoriteGameDocument = HydratedDocument<FavoriteGame>;

/**
 * Per-user favorited games stored in the "favorite_games" collection.
 */
@Schema({ timestamps: { createdAt: true, updatedAt: false }, collection: 'favorite_games' })
export class FavoriteGame {
  @Prop({ type: Types.ObjectId, ref: User.name, required: true, index: true })
  userId!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: Game.name, required: true })
  gameId!: Types.ObjectId;
}

export const FavoriteGameSchema = SchemaFactory.createForClass(FavoriteGame);

FavoriteGameSchema.index({ userId: 1, gameId: 1 }, { unique: true });
