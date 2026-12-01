import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Schema as MongooseSchema, Types } from 'mongoose';
import type { HydratedDocument } from 'mongoose';
import { TransactionDirectionEnum, TransactionStatusEnum, TransactionTypeEnum } from 'src/common/helpers/enum';
import { User } from './user.schema';

export type TransactionDocument = HydratedDocument<Transaction>;

/**
 * Immutable financial ledger entries stored in the "transactions" collection.
 */
@Schema({ timestamps: true, collection: 'transactions' })
export class Transaction {
  @Prop({ type: Types.ObjectId, ref: User.name, required: true, index: true })
  userId!: Types.ObjectId;

  @Prop({ type: String, required: true, unique: true, trim: true })
  referenceId!: string;

  @Prop({ type: String, enum: Object.values(TransactionTypeEnum), required: true, index: true })
  type!: TransactionTypeEnum;

  @Prop({ type: String, enum: Object.values(TransactionDirectionEnum), required: true })
  direction!: TransactionDirectionEnum;

  @Prop({ type: MongooseSchema.Types.Decimal128, required: true })
  amount!: Types.Decimal128;

  @Prop({ type: MongooseSchema.Types.Decimal128, required: true })
  balanceBefore!: Types.Decimal128;

  @Prop({ type: MongooseSchema.Types.Decimal128, required: true })
  balanceAfter!: Types.Decimal128;

  @Prop({
    type: String,
    enum: Object.values(TransactionStatusEnum),
    default: TransactionStatusEnum.PENDING,
    required: true,
    index: true,
  })
  status!: TransactionStatusEnum;

  @Prop({ type: Types.ObjectId })
  relatedId?: Types.ObjectId;

  @Prop({ type: String, trim: true })
  remark?: string;
}

export const TransactionSchema = SchemaFactory.createForClass(Transaction);

TransactionSchema.index({ userId: 1, createdAt: -1 });
TransactionSchema.index({ userId: 1, type: 1, status: 1 });
