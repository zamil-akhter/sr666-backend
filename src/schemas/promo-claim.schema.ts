import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Schema as MongooseSchema, Types } from 'mongoose';
import type { HydratedDocument } from 'mongoose';
import { PromoClaimStatusEnum } from 'src/common/helpers/enum';
import { Promotion } from './promotion.schema';
import { User } from './user.schema';

export type PromoClaimDocument = HydratedDocument<PromoClaim>;

/**
 * Tracks per-user promotional reward claims in the "promo_claims" collection.
 */
@Schema({ timestamps: true, collection: 'promo_claims' })
export class PromoClaim {
  @Prop({ type: Types.ObjectId, ref: User.name, required: true, index: true })
  userId!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: Promotion.name, required: true, index: true })
  promotionId!: Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.Decimal128, required: true })
  amount!: Types.Decimal128;

  @Prop({
    type: String,
    enum: Object.values(PromoClaimStatusEnum),
    default: PromoClaimStatusEnum.UNCLAIMED,
    required: true,
    index: true,
  })
  status!: PromoClaimStatusEnum;

  @Prop({ type: Date })
  claimedAt?: Date;
}

export const PromoClaimSchema = SchemaFactory.createForClass(PromoClaim);

PromoClaimSchema.index({ userId: 1, promotionId: 1, status: 1 });
