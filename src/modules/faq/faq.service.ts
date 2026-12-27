import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId } from 'mongoose';
import type { Model } from 'mongoose';
import { FaqCategoryEnum } from 'src/common/helpers/enum';
import { messages } from 'src/common/helpers/messages';
import { Faq } from 'src/schemas/faq.schema';
import type { FaqDocument } from 'src/schemas/faq.schema';

/**
 * Public user-facing service serving active Help Center FAQs added by admins.
 */
@Injectable()
export class FaqService {
  constructor(
    @InjectModel(Faq.name)
    private readonly faqModel: Model<FaqDocument>,
  ) {}

  async listActiveFaqs(category?: FaqCategoryEnum) {
    const filter: Record<string, unknown> = { isActive: true };
    if (category) filter.category = category;

    const docs = await this.faqModel.find(filter).sort({ sortOrder: 1, createdAt: 1 }).lean();

    return {
      success: true,
      message: messages.FAQS_FETCHED_SUCCESSFULLY,
      data: {
        items: docs.map((doc) => ({
          id: doc._id.toString(),
          category: doc.category,
          question: doc.question,
          answer: doc.answer,
          sortOrder: doc.sortOrder,
        })),
      },
    };
  }

  async getActiveFaqById(id: string) {
    if (!isValidObjectId(id)) {
      return { success: false, message: messages.INVALID_FAQ_ID };
    }

    const doc = await this.faqModel.findOne({ _id: id, isActive: true }).lean();
    if (!doc) {
      return { success: false, message: messages.FAQ_NOT_FOUND };
    }

    return {
      success: true,
      message: messages.FAQ_FETCHED_SUCCESSFULLY,
      data: {
        id: doc._id.toString(),
        category: doc.category,
        question: doc.question,
        answer: doc.answer,
        sortOrder: doc.sortOrder,
      },
    };
  }
}
