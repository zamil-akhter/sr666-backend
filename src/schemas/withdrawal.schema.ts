import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Schema as MongooseSchema, Types } from 'mongoose';
import type { HydratedDocument } from 'mongoose';
import { WithdrawalStatusEnum } from 'src/common/helpers/enum';
import { BankAccount } from './bank-account.schema';
import { User } from './user.schema';

const ZERO_DECIMAL = () => Types.Decimal128.fromString('0');

export type WithdrawalDocument = HydratedDocument<Withdrawal>;

/**
 * User withdrawal requests stored in the "withdrawals" collection.
 */
@Schema({ timestamps: true, collection: 'withdrawals' })
export class Withdrawal {
  @Prop({ type: Types.ObjectId, ref: User.name, required: true, index: true })
  userId!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: BankAccount.name, required: true })
  bankAccountId!: Types.ObjectId;

  @Prop({ type: String, required: true, unique: true, trim: true })
  orderNo!: string;

  @Prop({ type: MongooseSchema.Types.Decimal128, required: true })
  amount!: Types.Decimal128;

  @Prop({ type: MongooseSchema.Types.Decimal128, default: ZERO_DECIMAL, required: true })
  fee!: Types.Decimal128;

  @Prop({ type: MongooseSchema.Types.Decimal128, required: true })
  netAmount!: Types.Decimal128;

  @Prop({
    type: String,
    enum: Object.values(WithdrawalStatusEnum),
    default: WithdrawalStatusEnum.PENDING,
    required: true,
    index: true,
  })
  status!: WithdrawalStatusEnum;

  @Prop({ type: Types.ObjectId, ref: User.name })
  reviewedBy?: Types.ObjectId;

  @Prop({ type: Date })
  reviewedAt?: Date;

  @Prop({ type: String, trim: true })
  rejectionReason?: string;

  @Prop({ type: String, trim: true })
  payoutRef?: string;
}

export const WithdrawalSchema = SchemaFactory.createForClass(Withdrawal);

WithdrawalSchema.index({ userId: 1, createdAt: -1 });
WithdrawalSchema.index({ status: 1, createdAt: -1 });
