import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Schema as MongooseSchema, Types } from 'mongoose';
import type { HydratedDocument } from 'mongoose';
import { User } from './user.schema';

const ZERO_DECIMAL = () => Types.Decimal128.fromString('0');

export type ReferralDocument = HydratedDocument<Referral>;

/**
 * Tracks inviter-to-invitee relationships and subordinate totals in the "referrals" collection.
 */
@Schema({ timestamps: true, collection: 'referrals' })
export class Referral {
  @Prop({ type: Types.ObjectId, ref: User.name, required: true, index: true })
  inviterId!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: User.name, required: true, unique: true })
  inviteeId!: Types.ObjectId;

  @Prop({ type: String, required: true, trim: true })
  inviteCodeUsed!: string;

  @Prop({ type: Number, default: 1, min: 1, max: 3, required: true })
  tierLevel!: number;

  @Prop({ type: MongooseSchema.Types.Decimal128, default: ZERO_DECIMAL, required: true })
  totalSubordinateDeposit!: Types.Decimal128;

  @Prop({ type: MongooseSchema.Types.Decimal128, default: ZERO_DECIMAL, required: true })
  totalSubordinateBet!: Types.Decimal128;

  @Prop({ type: MongooseSchema.Types.Decimal128, default: ZERO_DECIMAL, required: true })
  commissionEarned!: Types.Decimal128;
}

export const ReferralSchema = SchemaFactory.createForClass(Referral);

ReferralSchema.index({ inviterId: 1, tierLevel: 1, createdAt: -1 });
