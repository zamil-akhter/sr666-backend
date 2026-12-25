import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId } from 'mongoose';
import type { Model } from 'mongoose';
import { SupportPlatformEnum } from 'src/common/helpers/enum';
import { messages } from 'src/common/helpers/messages';
import { SupportChannel } from 'src/schemas/support-channel.schema';
import type { SupportChannelDocument } from 'src/schemas/support-channel.schema';

/**
 * Public user-facing service serving active official support channels.
 */
@Injectable()
export class SupportChannelService {
  constructor(
    @InjectModel(SupportChannel.name)
    private readonly supportChannelModel: Model<SupportChannelDocument>,
  ) {}

  async listActiveChannels(platform?: SupportPlatformEnum) {
    const filter: Record<string, unknown> = { isActive: true };
    if (platform) filter.platform = platform;

    const docs = await this.supportChannelModel.find(filter).sort({ sortOrder: 1, createdAt: 1 }).lean();

    return {
      success: true,
      message: messages.SUPPORT_CHANNELS_FETCHED_SUCCESSFULLY,
      data: {
        items: docs.map((doc) => ({
          id: doc._id.toString(),
          platform: doc.platform,
          nickname: doc.nickname,
          handle: doc.handle,
          url: doc.url,
          isOnline: doc.isOnline,
          sortOrder: doc.sortOrder,
        })),
      },
    };
  }

  async getActiveChannelById(id: string) {
    if (!isValidObjectId(id)) {
      return { success: false, message: messages.INVALID_SUPPORT_CHANNEL_ID };
    }

    const doc = await this.supportChannelModel.findOne({ _id: id, isActive: true }).lean();
    if (!doc) {
      return { success: false, message: messages.SUPPORT_CHANNEL_NOT_FOUND };
    }

    return {
      success: true,
      message: messages.SUPPORT_CHANNEL_FETCHED_SUCCESSFULLY,
      data: {
        id: doc._id.toString(),
        platform: doc.platform,
        nickname: doc.nickname,
        handle: doc.handle,
        url: doc.url,
        isOnline: doc.isOnline,
        sortOrder: doc.sortOrder,
      },
    };
  }
}
