import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId } from 'mongoose';
import type { Model } from 'mongoose';
import { messages } from 'src/common/helpers/messages';
import type { SafeUserResponse, ServiceResponse } from 'src/modules/auth/auth.service';
import { User } from 'src/schemas/user.schema';
import type { UserDocument } from 'src/schemas/user.schema';

/**
 * Handles user profile lookups and sanitized response mapping.
 */
@Injectable()
export class UserService {
  constructor(@InjectModel(User.name) private readonly userModel: Model<UserDocument>) {}

  async getMe(userId: string): Promise<ServiceResponse<SafeUserResponse>> {
    if (!isValidObjectId(userId)) {
      return { success: false, message: messages.USER_NOT_FOUND };
    }

    const user = await this.userModel.findById(userId).exec();
    if (!user) {
      return { success: false, message: messages.USER_NOT_FOUND };
    }

    return {
      success: true,
      message: messages.USER_FETCHED_SUCCESSFULLY,
      data: this.toSafeUser(user),
    };
  }

  private toSafeUser(user: UserDocument): SafeUserResponse {
    const timestamps = user as unknown as {
      createdAt?: Date;
      updatedAt?: Date;
    };

    return {
      id: user._id.toString(),
      registerAs: user.registerAs,
      role: user.role,
      countryCode: user.countryCode,
      phoneNumber: user.phoneNumber,
      accountId: user.accountId,
      email: user.email,
      isPhoneVerified: user.isPhoneVerified,
      isEmailVerified: user.isEmailVerified,
      agreedToTerms: user.agreedToTerms,
      agreedToTermsAt: user.agreedToTermsAt,
      nickName: user.nickName,
      dateOfBirth: user.dateOfBirth,
      socialAccounts: user.socialAccounts ?? {},
      profilePic: user.profilePic,
      createdAt: timestamps.createdAt,
      updatedAt: timestamps.updatedAt,
    };
  }
}
