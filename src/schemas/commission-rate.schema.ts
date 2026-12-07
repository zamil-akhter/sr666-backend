import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Schema as MongooseSchema, Types } from 'mongoose';
import type { HydratedDocument } from 'mongoose';

const ZERO_DECIMAL = () => Types.Decimal128.fromString('0');

export type CommissionRateDocument = HydratedDocument<CommissionRate>;

/**
 * Configurable referral commission tiers stored in the "commission_rates" collection.
 */
@Schema({ timestamps: true, collection: 'commission_rates' })
export class CommissionRate {
  @Prop({ type: Number, required: true, unique: true, min: 1 })
  tierLevel!: number;

  @Prop({ type: String, required: true, trim: true, lowercase: true })
  categorySlug!: string;

  @Prop({ type: MongooseSchema.Types.Decimal128, default: ZERO_DECIMAL, required: true })
  minTurnover!: Types.Decimal128;

  @Prop({ type: Number, required: true, min: 0, max: 100 })
  ratePercent!: number;

  @Prop({ type: Boolean, default: true, required: true })
  isActive!: boolean;
}

export const CommissionRateSchema = SchemaFactory.createForClass(CommissionRate);
