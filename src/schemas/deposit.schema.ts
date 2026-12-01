import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Schema as MongooseSchema, Types } from 'mongoose';
import type { HydratedDocument } from 'mongoose';
import { DepositStatusEnum, PaymentMethodEnum } from 'src/common/helpers/enum';
import { User } from './user.schema';

const ZERO_DECIMAL = () => Types.Decimal128.fromString('0');

export type DepositDocument = HydratedDocument<Deposit>;

/**
 * User deposit orders stored in the "deposits" collection.
 */
@Schema({ timestamps: true, collection: 'deposits' })
export class Deposit {
  @Prop({ type: Types.ObjectId, ref: User.name, required: true, index: true })
  userId!: Types.ObjectId;

  @Prop({ type: String, required: true, unique: true, trim: true })
  orderNo!: string;

  @Prop({ type: MongooseSchema.Types.Decimal128, required: true })
  amount!: Types.Decimal128;

  @Prop({ type: MongooseSchema.Types.Decimal128, default: ZERO_DECIMAL, required: true })
  bonusAmount!: Types.Decimal128;

  @Prop({ type: String, enum: Object.values(PaymentMethodEnum), required: true })
  paymentMethod!: PaymentMethodEnum;

  @Prop({ type: String, trim: true })
  gatewayOrderId?: string;

  @Prop({ type: String, trim: true })
  proofImageUrl?: string;

  @Prop({
    type: String,
    enum: Object.values(DepositStatusEnum),
    default: DepositStatusEnum.PENDING,
    required: true,
    index: true,
  })
  status!: DepositStatusEnum;

  @Prop({ type: Types.ObjectId, ref: User.name })
  reviewedBy?: Types.ObjectId;

  @Prop({ type: Date })
  reviewedAt?: Date;

  @Prop({ type: String, trim: true })
  rejectionReason?: string;
}

export const DepositSchema = SchemaFactory.createForClass(Deposit);

DepositSchema.index({ userId: 1, createdAt: -1 });
DepositSchema.index({ status: 1, createdAt: -1 });
