import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import { FindUsLinkTypeEnum } from 'src/common/helpers/enum';
import { messages } from 'src/common/helpers/messages';
import { FindUsLink } from 'src/schemas/find-us-link.schema';
import type { FindUsLinkDocument } from 'src/schemas/find-us-link.schema';

export interface PublicFindUsLinkItem {
  id: string;
  type: FindUsLinkTypeEnum;
  label?: string;
  url: string;
  sortOrder: number;
}

/**
 * Serves active official domains and mirror URLs for the user-facing "Find us" modal.
 */
@Injectable()
export class FindUsService {
  constructor(
    @InjectModel(FindUsLink.name)
    private readonly findUsLinkModel: Model<FindUsLinkDocument>,
  ) {}

  async getActiveLinks() {
    const docs = await this.findUsLinkModel.find({ isActive: true }).sort({ sortOrder: 1, createdAt: 1 }).lean();

    const items: PublicFindUsLinkItem[] = docs.map((doc) => ({
      id: doc._id.toString(),
      type: doc.type,
      ...(doc.label ? { label: doc.label } : {}),
      url: doc.url,
      sortOrder: doc.sortOrder,
    }));

    const officialDomains = items.filter((item) => item.type === FindUsLinkTypeEnum.OFFICIAL);
    const mirrors = items.filter((item) => item.type === FindUsLinkTypeEnum.MIRROR);

    return {
      success: true,
      message: messages.FIND_US_LINKS_FETCHED_SUCCESSFULLY,
      data: {
        officialDomains,
        mirrors,
        items,
      },
    };
  }
}
