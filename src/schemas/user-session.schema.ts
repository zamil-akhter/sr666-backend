import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import type { HydratedDocument } from 'mongoose';
import { DeviceTypeEnum } from 'src/common/helpers/enum';
import { User } from './user.schema';

export type UserSessionDocument = HydratedDocument<UserSession>;

/**
 * Tracks authenticated user sessions, device fingerprints, network metadata,
 * approximate geolocation, and token lifecycle in the "user_sessions" collection.
 */
@Schema({ timestamps: true, collection: 'user_sessions' })
export class UserSession {
  @Prop({ type: Types.ObjectId, ref: User.name, required: true, index: true })
  userId!: Types.ObjectId;

  @Prop({ type: String, trim: true })
  deviceId?: string;

  @Prop({ type: String, trim: true })
  clientName?: string;

  @Prop({ type: String, trim: true })
  clientVersion?: string;

  @Prop({
    type: String,
    enum: Object.values(DeviceTypeEnum),
    default: DeviceTypeEnum.UNKNOWN,
    required: true,
  })
  deviceType!: DeviceTypeEnum;

  @Prop({ type: String, trim: true })
  deviceBrand?: string;

  @Prop({ type: String, trim: true })
  deviceModel?: string;

  @Prop({ type: String, trim: true })
  browserName?: string;

  @Prop({ type: String, trim: true })
  browserVersion?: string;

  @Prop({ type: String, trim: true })
  browserEngine?: string;

  @Prop({ type: String, trim: true })
  operatingSystem?: string;

  @Prop({ type: String, trim: true })
  osVersion?: string;

  @Prop({ type: String, trim: true })
  userAgent?: string;

  @Prop({ type: String, trim: true })
  screenResolution?: string;

  @Prop({ type: String, trim: true })
  language?: string;

  @Prop({ type: String, trim: true })
  timezone?: string;

  @Prop({ type: String, trim: true })
  connectionType?: string;

  @Prop({ type: String, trim: true })
  ipAddress?: string;

  @Prop({ type: String, trim: true })
  country?: string;

  @Prop({ type: String, trim: true, uppercase: true })
  countryCode?: string;

  @Prop({ type: String, trim: true })
  state?: string;

  @Prop({ type: String, trim: true })
  city?: string;

  @Prop({ type: String, trim: true })
  region?: string;

  @Prop({ type: Number })
  latitude?: number;

  @Prop({ type: Number })
  longitude?: number;

  // Excluded from default projections to avoid leaking token identifiers in API responses.
  @Prop({ type: String, trim: true, select: false })
  refreshTokenId?: string;

  @Prop({ type: Date, default: () => new Date(), required: true })
  loginAt!: Date;

  @Prop({ type: Date, default: () => new Date(), required: true })
  lastActiveAt!: Date;

  @Prop({ type: Date, required: true })
  expiresAt!: Date;

  @Prop({ type: Date })
  revokedAt?: Date;

  @Prop({ type: String, trim: true })
  revokeReason?: string;

  @Prop({ type: Boolean, default: true, required: true })
  isActive!: boolean;

  // Typically computed dynamically per request against the caller's active session ID.
  @Prop({ type: Boolean, default: false, required: true })
  isCurrentDevice!: boolean;
}

export const UserSessionSchema = SchemaFactory.createForClass(UserSession);

// Fast lookup of active sessions per user ordered by most recent activity.
UserSessionSchema.index({ userId: 1, isActive: 1, lastActiveAt: -1 });

// Fast lookup when updating or revoking an existing session for the same device.
UserSessionSchema.index({ userId: 1, deviceId: 1 });

// Unique lookup for token rotation and revocation while allowing omitted values.
UserSessionSchema.index(
  { refreshTokenId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      refreshTokenId: { $type: 'string' },
    },
  },
);

// TTL index automatically removes expired session documents from MongoDB.
UserSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
