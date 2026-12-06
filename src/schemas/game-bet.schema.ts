import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Schema as MongooseSchema, Types } from 'mongoose';
import type { HydratedDocument } from 'mongoose';
import { GameBetStatusEnum } from 'src/common/helpers/enum';
import { Game } from './game.schema';
import { User } from './user.schema';

const ZERO_DECIMAL = () => Types.Decimal128.fromString('0');

export type GameBetDocument = HydratedDocument<GameBet>;

/**
 * Individual game wager records stored in the "game_bets" collection.
 */
@Schema({ timestamps: true, collection: 'game_bets' })
export class GameBet {
  @Prop({ type: Types.ObjectId, ref: User.name, required: true, index: true })
  userId!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: Game.name, required: true, index: true })
  gameId!: Types.ObjectId;

  @Prop({ type: String, required: true, unique: true, trim: true })
  roundId!: string;

  @Prop({ type: MongooseSchema.Types.Decimal128, required: true })
  betAmount!: Types.Decimal128;

  @Prop({ type: MongooseSchema.Types.Decimal128, default: ZERO_DECIMAL, required: true })
  validBetAmount!: Types.Decimal128;

  @Prop({ type: MongooseSchema.Types.Decimal128, default: ZERO_DECIMAL, required: true })
  winAmount!: Types.Decimal128;

  @Prop({ type: MongooseSchema.Types.Decimal128, default: ZERO_DECIMAL, required: true })
  netProfit!: Types.Decimal128;

  @Prop({
    type: String,
    enum: Object.values(GameBetStatusEnum),
    default: GameBetStatusEnum.OPEN,
    required: true,
    index: true,
  })
  status!: GameBetStatusEnum;

  @Prop({ type: Date })
  settledAt?: Date;
}

export const GameBetSchema = SchemaFactory.createForClass(GameBet);

GameBetSchema.index({ userId: 1, createdAt: -1 });
GameBetSchema.index({ gameId: 1, createdAt: -1 });
