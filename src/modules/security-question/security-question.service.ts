import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Types } from 'mongoose';
import type { Model } from 'mongoose';
import { messages } from 'src/common/helpers/messages';
import { SecurityQuestion } from 'src/schemas/security-question.schema';
import type { SecurityQuestionDocument } from 'src/schemas/security-question.schema';
import { SecuritySettings } from 'src/schemas/security-settings.schema';
import type { SecuritySettingsDocument } from 'src/schemas/security-settings.schema';
import type { SaveUserSecurityQuestionDto } from './dto/save-user-security-question.dto';

/**
 * Public and authenticated user service for browsing and configuring security questions.
 */
@Injectable()
export class SecurityQuestionService {
  constructor(
    @InjectModel(SecurityQuestion.name)
    private readonly securityQuestionModel: Model<SecurityQuestionDocument>,
    @InjectModel(SecuritySettings.name)
    private readonly securitySettingsModel: Model<SecuritySettingsDocument>,
  ) {}

  async listActiveQuestions() {
    const docs = await this.securityQuestionModel.find({ isActive: true }).sort({ sortOrder: 1, createdAt: 1 }).lean();

    return {
      success: true,
      message: messages.SECURITY_QUESTIONS_FETCHED_SUCCESSFULLY,
      data: {
        items: docs.map((doc) => ({
          id: doc._id.toString(),
          question: doc.question,
          sortOrder: doc.sortOrder,
        })),
      },
    };
  }

  async getActiveQuestionById(id: string) {
    if (!isValidObjectId(id)) {
      return { success: false, message: messages.INVALID_SECURITY_QUESTION_ID };
    }

    const doc = await this.securityQuestionModel.findOne({ _id: id, isActive: true }).lean();
    if (!doc) {
      return { success: false, message: messages.SECURITY_QUESTION_NOT_FOUND };
    }

    return {
      success: true,
      message: messages.SECURITY_QUESTION_FETCHED_SUCCESSFULLY,
      data: {
        id: doc._id.toString(),
        question: doc.question,
        sortOrder: doc.sortOrder,
      },
    };
  }

  async getMySecurityQuestion(userId: string) {
    if (!isValidObjectId(userId)) {
      return { success: false, message: messages.USER_NOT_FOUND };
    }

    const settings = await this.securitySettingsModel.findOne({ userId: new Types.ObjectId(userId) }).lean();

    if (!settings?.securityQuestionId) {
      return {
        success: true,
        message: messages.SECURITY_QUESTION_FETCHED_SUCCESSFULLY,
        data: {
          hasSecurityQuestion: false,
          questionId: null,
          question: null,
        },
      };
    }

    const questionDoc = await this.securityQuestionModel.findById(settings.securityQuestionId).lean();

    return {
      success: true,
      message: messages.SECURITY_QUESTION_FETCHED_SUCCESSFULLY,
      data: {
        hasSecurityQuestion: Boolean(questionDoc),
        questionId: questionDoc ? questionDoc._id.toString() : null,
        question: questionDoc ? questionDoc.question : null,
      },
    };
  }

  async saveMySecurityQuestion(userId: string, dto: SaveUserSecurityQuestionDto) {
    if (!isValidObjectId(userId)) {
      return { success: false, message: messages.USER_NOT_FOUND };
    }

    const trimmedAnswer = dto.answer.trim();
    const trimmedConfirm = dto.confirmAnswer.trim();

    if (!trimmedAnswer || trimmedAnswer !== trimmedConfirm) {
      return { success: false, message: messages.SECURITY_ANSWER_MISMATCH };
    }

    if (!isValidObjectId(dto.questionId)) {
      return { success: false, message: messages.INVALID_SECURITY_QUESTION_ID };
    }

    const questionDoc = await this.securityQuestionModel.findById(dto.questionId).lean();
    if (!questionDoc) {
      return { success: false, message: messages.SECURITY_QUESTION_NOT_FOUND };
    }
    if (!questionDoc.isActive) {
      return { success: false, message: messages.SECURITY_QUESTION_INACTIVE };
    }

    await this.securitySettingsModel.findOneAndUpdate(
      { userId: new Types.ObjectId(userId) },
      {
        $set: {
          securityQuestionId: questionDoc._id,
          securityAnswer: trimmedAnswer,
        },
      },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
    );

    return {
      success: true,
      message: messages.SECURITY_QUESTION_SAVED_SUCCESSFULLY,
      data: {
        hasSecurityQuestion: true,
        questionId: questionDoc._id.toString(),
        question: questionDoc.question,
      },
    };
  }
}
