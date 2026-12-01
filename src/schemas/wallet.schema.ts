import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Schema as MongooseSchema, Types } from 'mongoose';
import type { HydratedDocument } from 'mongoose';
import { CurrencyEnum } from 'src/common/helpers/enum';
import { User } from './user.schema';

const ZERO_DECIMAL = () => Types.Decimal128.fromString('0');

export type WalletDocument = HydratedDocument<Wallet>;

/**
 * Atomic per-user wallet balances stored in the "wallets" collection.
 */
@Schema({ timestamps: true, collection: 'wallets' })
export class Wallet {
  @Prop({ type: Types.ObjectId, ref: User.name, required: true, unique: true, index: true })
  userId!: Types.ObjectId;

  @Prop({ type: String, enum: Object.values(CurrencyEnum), default: CurrencyEnum.PKR, required: true })
  currency!: CurrencyEnum;

  @Prop({ type: MongooseSchema.Types.Decimal128, default: ZERO_DECIMAL, required: true })
  availableBalance!: Types.Decimal128;

  @Prop({ type: MongooseSchema.Types.Decimal128, default: ZERO_DECIMAL, required: true })
  bonusBalance!: Types.Decimal128;

  @Prop({ type: MongooseSchema.Types.Decimal128, default: ZERO_DECIMAL, required: true })
  lockedBalance!: Types.Decimal128;

  @Prop({ type: MongooseSchema.Types.Decimal128, default: ZERO_DECIMAL, required: true })
  wageringRequired!: Types.Decimal128;

  @Prop({ type: MongooseSchema.Types.Decimal128, default: ZERO_DECIMAL, required: true })
  wageringCompleted!: Types.Decimal128;

  @Prop({ type: MongooseSchema.Types.Decimal128, default: ZERO_DECIMAL, required: true })
  totalDeposited!: Types.Decimal128;

  @Prop({ type: MongooseSchema.Types.Decimal128, default: ZERO_DECIMAL, required: true })
  totalWithdrawn!: Types.Decimal128;

  @Prop({ type: MongooseSchema.Types.Decimal128, default: ZERO_DECIMAL, required: true })
  totalBonusClaimed!: Types.Decimal128;
}

export const WalletSchema = SchemaFactory.createForClass(Wallet);
