import { applyDecorators } from '@nestjs/common';
import { ApiBadRequestResponse, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { messages } from 'src/common/helpers/messages';
import { InternalServerErrorSwagger } from 'src/common/helpers/utility';

/**
 * Controller-level Swagger tag decorator for authentication routes.
 */
export const AuthTag = () => {
  return applyDecorators(ApiTags('Auth'));
};

/**
 * Swagger documentation decorator for the register endpoint.
 */
export const RegisterSwagger = () => {
  return applyDecorators(
    ApiOperation({
      summary: 'Register a new user',
      description: 'Registers a user using either a phone number (with password or verification code) or an account ID (with password), hashes the password with bcrypt, and returns a signed JWT access token.',
    }),
    ApiOkResponse({
      description: messages.REGISTRATION_SUCCESSFUL,
      schema: {
        example: {
          statusCode: 200,
          message: messages.REGISTRATION_SUCCESSFUL,
          data: {
            accessToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
            user: {
              id: '676f1c2e9a4b8f1d2c3e4f5a',
              registerAs: 'PHONE',
              countryCode: '+90',
              phoneNumber: '9876543210',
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
      },
    }),
    ApiBadRequestResponse({
      description: 'Bad Request - Validation or registration rule failure',
      content: {
        'application/json': {
          examples: {
            TermsRequired: {
              summary: 'Terms not accepted',
              value: {
                statusCode: 400,
                message: 'You must agree to the terms and conditions to register.',
              },
            },
            PhoneAuthMethodMissing: {
              summary: 'Phone missing password and verification code',
              value: {
                statusCode: 400,
                message: messages.PHONE_AUTH_METHOD_REQUIRED,
              },
            },
            VerificationCodeAccountNotAllowed: {
              summary: 'Verification code used with ACCOUNT mode',
              value: {
                statusCode: 400,
                message: messages.VERIFICATION_CODE_PHONE_ONLY,
              },
            },
            PhoneAlreadyExists: {
              summary: 'Duplicate phone number',
              value: {
                statusCode: 400,
                message: messages.PHONE_ALREADY_EXISTS,
              },
            },
            AccountAlreadyExists: {
              summary: 'Duplicate accountId',
              value: {
                statusCode: 400,
                message: messages.ACCOUNT_ALREADY_EXISTS,
              },
            },
            EmailAlreadyExists: {
              summary: 'Duplicate email address',
              value: {
                statusCode: 400,
                message: messages.EMAIL_ALREADY_EXISTS,
              },
            },
          },
        },
      },
    }),
    InternalServerErrorSwagger(),
  );
};

/**
 * Swagger documentation decorator for the login endpoint.
 */
export const LoginSwagger = () => {
  return applyDecorators(
    ApiOperation({
      summary: 'Login user',
      description: 'Authenticates a user using either a phone number (with country code) or an account ID along with their password, and returns a signed JWT access token.',
    }),
    ApiOkResponse({
      description: messages.LOGIN_SUCCESSFUL,
      schema: {
        example: {
          statusCode: 200,
          message: messages.LOGIN_SUCCESSFUL,
          data: {
            accessToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
            user: {
              id: '676f1c2e9a4b8f1d2c3e4f5a',
              registerAs: 'PHONE',
              countryCode: '+90',
              phoneNumber: '9876543210',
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
      },
    }),
    ApiBadRequestResponse({
      description: 'Bad Request - Validation or authentication failure',
      content: {
        'application/json': {
          examples: {
            InvalidCredentials: {
              summary: 'Wrong identifier or password',
              value: {
                statusCode: 400,
                message: messages.INVALID_CREDENTIALS,
              },
            },
            PasswordNotSet: {
              summary: 'User registered with verification code only',
              value: {
                statusCode: 400,
                message: messages.PASSWORD_NOT_SET,
              },
            },
          },
        },
      },
    }),
    InternalServerErrorSwagger(),
  );
};
