import { applyDecorators } from '@nestjs/common';
import { ApiBadRequestResponse, ApiBearerAuth, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { messages } from 'src/common/helpers/messages';
import { InternalServerErrorSwagger, UnauthorizedSwagger } from 'src/common/helpers/utility';

/**
 * Controller-level Swagger tag decorator for user routes.
 */
export const UserTag = () => {
  return applyDecorators(ApiTags('User'));
};

/**
 * Swagger documentation decorator for fetching the authenticated user profile.
 */
export const GetMeSwagger = () => {
  return applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({
      summary: 'Get authenticated user details',
      description: 'Returns the profile details of the currently authenticated user based on the Bearer JWT token.',
    }),
    ApiOkResponse({
      description: messages.USER_FETCHED_SUCCESSFULLY,
      schema: {
        example: {
          statusCode: 200,
          message: messages.USER_FETCHED_SUCCESSFULLY,
          data: {
            id: '676f1c2e9a4b8f1d2c3e4f5a',
            registerAs: 'ACCOUNT',
            role: 'USER',
            accountId: 'demo123',
            displayNamePreference: 'NICKNAME',
            themePreference: 'SYSTEM',
            themeSchedule: { start: '22:00', end: '06:00' },
            email: 'user@sr666.app',
            isPhoneVerified: false,
            isEmailVerified: false,
            agreedToTerms: true,
            agreedToTermsAt: '2026-12-28T08:00:00.000Z',
            socialAccounts: {},
            createdAt: '2026-12-28T08:00:00.000Z',
            updatedAt: '2026-12-28T08:00:00.000Z',
          },
        },
      },
    }),
    ApiBadRequestResponse({
      description: messages.USER_NOT_FOUND,
      schema: {
        example: {
          statusCode: 400,
          message: messages.USER_NOT_FOUND,
        },
      },
    }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );
};

/**
 * Swagger documentation decorator for updating the authenticated user profile.
 */
export const UpdateMeSwagger = () => {
  return applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({
      summary: 'Update authenticated user details',
      description: 'Allows the currently authenticated user to update their nickname, email, profile picture, social accounts, and date of birth (18+, unchangeable once set).',
    }),
    ApiOkResponse({
      description: messages.USER_UPDATED_SUCCESSFULLY,
      schema: {
        example: {
          statusCode: 200,
          message: messages.USER_UPDATED_SUCCESSFULLY,
          data: {
            id: '676f1c2e9a4b8f1d2c3e4f5a',
            registerAs: 'ACCOUNT',
            role: 'USER',
            accountId: 'demo123',
            nickName: 'Zamil',
            displayNamePreference: 'NICKNAME',
            themePreference: 'SYSTEM',
            themeSchedule: { start: '22:00', end: '06:00' },
            email: 'user@sr666.app',
            dateOfBirth: '2000-05-15T00:00:00.000Z',
            profilePic: 'https://example.com/avatar.png',
            socialAccounts: {
              whatsapp: '+923001234567',
              facebook: 'zamil.fb',
              telegram: '@zamilakhter',
              instagram: 'zamilakhter.ai',
            },
            isPhoneVerified: false,
            isEmailVerified: false,
            agreedToTerms: true,
            agreedToTermsAt: '2026-12-28T08:00:00.000Z',
            createdAt: '2026-12-28T08:00:00.000Z',
            updatedAt: '2026-12-28T13:55:00.000Z',
          },
        },
      },
    }),
    ApiBadRequestResponse({
      description: 'Validation or update rule failure',
      content: {
        'application/json': {
          examples: {
            EmailAlreadyExists: {
              summary: 'Duplicate email address',
              value: {
                statusCode: 400,
                message: messages.EMAIL_ALREADY_EXISTS,
              },
            },
            DobAlreadySet: {
              summary: 'Date of birth already locked',
              value: {
                statusCode: 400,
                message: messages.DOB_ALREADY_SET,
              },
            },
            AgeRestriction: {
              summary: 'User under 18 years old',
              value: {
                statusCode: 400,
                message: messages.AGE_RESTRICTION,
              },
            },
          },
        },
      },
    }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );
};

/**
 * Swagger documentation decorator for fetching withdrawal password status.
 */
export const GetWithdrawalPasswordStatusSwagger = () => {
  return applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({
      summary: 'Get authenticated user withdrawal password status',
      description: 'Returns whether the user has configured a 6-digit withdrawal password without exposing the PIN.',
    }),
    ApiOkResponse({
      description: messages.WITHDRAWAL_PASSWORD_STATUS_FETCHED,
    }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );
};

/**
 * Swagger documentation decorator for setting/updating the 6-digit withdrawal password.
 */
export const SetWithdrawalPasswordSwagger = () => {
  return applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({
      summary: 'Set or update authenticated user 6-digit withdrawal password',
      description: 'Saves the 6-digit withdrawal PIN and marks isWithdrawalPasswordSet as true.',
    }),
    ApiOkResponse({
      description: messages.WITHDRAWAL_PASSWORD_SAVED_SUCCESSFULLY,
    }),
    ApiBadRequestResponse({
      description: messages.WITHDRAWAL_PASSWORD_MISMATCH,
    }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );
};

/**
 * Swagger documentation decorator for updating the authenticated user's login password.
 */
export const ChangePasswordSwagger = () => {
  return applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({
      summary: 'Change authenticated user login password',
      description: 'Verifies the current password (when already set) and saves a newly hashed login password.',
    }),
    ApiOkResponse({
      description: messages.PASSWORD_CHANGED_SUCCESSFULLY,
    }),
    ApiBadRequestResponse({
      description: messages.CURRENT_PASSWORD_INCORRECT,
    }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );
};
