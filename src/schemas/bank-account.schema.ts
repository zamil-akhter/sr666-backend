import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import type { HydratedDocument } from 'mongoose';
import { PaymentMethodEnum } from 'src/common/helpers/enum';
import { User } from './user.schema';

export type BankAccountDocument = HydratedDocument<BankAccount>;

/**
 * Saved withdrawal payout destinations stored in the "bank_accounts" collection.
 */
@Schema({ timestamps: true, collection: 'bank_accounts' })
export class BankAccount {
  @Prop({ type: Types.ObjectId, ref: User.name, required: true, index: true })
  userId!: Types.ObjectId;

  @Prop({ type: String, enum: Object.values(PaymentMethodEnum), required: true })
  methodType!: PaymentMethodEnum;

  @Prop({ type: String, required: true, trim: true })
  accountTitle!: string;

  @Prop({ type: String, required: true, trim: true })
  accountNumber!: string;

  @Prop({ type: String, trim: true })
  bankName?: string;

  @Prop({ type: String, trim: true })
  ifscOrBranchCode?: string;

  @Prop({ type: Boolean, default: false, required: true })
  isDefault!: boolean;

  @Prop({ type: Boolean, default: false, required: true })
  isVerified!: boolean;
}

export const BankAccountSchema = SchemaFactory.createForClass(BankAccount);

BankAccountSchema.index({ userId: 1, isDefault: -1 });
BankAccountSchema.index({ userId: 1, methodType: 1, accountNumber: 1 }, { unique: true });
