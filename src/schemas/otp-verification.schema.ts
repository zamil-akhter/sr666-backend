import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { HydratedDocument } from 'mongoose';
import { OtpChannelEnum, OtpPurposeEnum } from 'src/common/helpers/enum';

export type OtpVerificationDocument = HydratedDocument<OtpVerification>;

/**
 * Short-lived OTP verification records stored in the "otp_verifications" collection.
 */
@Schema({ timestamps: true, collection: 'otp_verifications' })
export class OtpVerification {
  @Prop({ type: String, required: true, trim: true, index: true })
  target!: string;

  @Prop({ type: String, enum: Object.values(OtpChannelEnum), required: true })
  channel!: OtpChannelEnum;

  @Prop({ type: String, enum: Object.values(OtpPurposeEnum), required: true })
  purpose!: OtpPurposeEnum;

  @Prop({ type: String, required: true, trim: true })
  code!: string;

  @Prop({ type: Number, default: 0, required: true })
  attempts!: number;

  @Prop({ type: Date, required: true })
  expiresAt!: Date;

  @Prop({ type: Date })
  verifiedAt?: Date;

  @Prop({ type: String, trim: true })
  ipAddress?: string;
}

export const OtpVerificationSchema = SchemaFactory.createForClass(OtpVerification);

OtpVerificationSchema.index({ target: 1, purpose: 1, createdAt: -1 });
OtpVerificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
