import { applyDecorators } from '@nestjs/common';
import { ApiBadRequestResponse, ApiBearerAuth, ApiOkResponse, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { messages } from 'src/common/helpers/messages';
import { InternalServerErrorSwagger, UnauthorizedSwagger } from 'src/common/helpers/utility';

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

/**
 * Swagger documentation decorator for listing active logged-in devices/sessions.
 */
export const SessionsSwagger = () => {
  return applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({
      summary: 'List all active logged-in sessions/devices',
      description: 'Returns all active, non-expired sessions for the authenticated user sorted by most recent activity, with isCurrentDevice flagged dynamically.',
    }),
    ApiOkResponse({
      description: messages.SESSIONS_FETCHED_SUCCESSFULLY,
      schema: {
        example: {
          statusCode: 200,
          message: messages.SESSIONS_FETCHED_SUCCESSFULLY,
          data: [
            {
              id: '6770a1b2c3d4e5f60718293a',
              userId: '676f1c2e9a4b8f1d2c3e4f5a',
              deviceType: 'DESKTOP',
              browserName: 'Chrome',
              browserVersion: '159.0.0.0',
              browserEngine: 'Blink',
              operatingSystem: 'Windows',
              osVersion: '10/11',
              language: 'en-GB',
              ipAddress: '127.0.0.1',
              loginAt: '2026-12-29T01:00:00.000Z',
              lastActiveAt: '2026-12-29T01:05:00.000Z',
              expiresAt: '2027-12-29T01:00:00.000Z',
              isActive: true,
              isCurrentDevice: true,
              createdAt: '2026-12-29T01:00:00.000Z',
              updatedAt: '2026-12-29T01:05:00.000Z',
            },
          ],
        },
      },
    }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );
};

/**
 * Swagger documentation decorator for fetching a particular session by ID.
 */
export const SessionByIdSwagger = () => {
  return applyDecorators(
    ApiBearerAuth('access-token'),
    ApiParam({
      name: 'id',
      description: 'MongoDB ObjectId of the session.',
      example: '6770a1b2c3d4e5f60718293a',
    }),
    ApiOperation({
      summary: 'Get particular session details',
      description: 'Returns full metadata for a specific session belonging to the authenticated user.',
    }),
    ApiOkResponse({
      description: messages.SESSION_FETCHED_SUCCESSFULLY,
      schema: {
        example: {
          statusCode: 200,
          message: messages.SESSION_FETCHED_SUCCESSFULLY,
          data: {
            id: '6770a1b2c3d4e5f60718293a',
            userId: '676f1c2e9a4b8f1d2c3e4f5a',
            deviceType: 'DESKTOP',
            browserName: 'Chrome',
            browserVersion: '159.0.0.0',
            browserEngine: 'Blink',
            operatingSystem: 'Windows',
            osVersion: '10/11',
            language: 'en-GB',
            ipAddress: '127.0.0.1',
            loginAt: '2026-12-29T01:00:00.000Z',
            lastActiveAt: '2026-12-29T01:05:00.000Z',
            expiresAt: '2027-12-29T01:00:00.000Z',
            isActive: true,
            isCurrentDevice: true,
            createdAt: '2026-12-29T01:00:00.000Z',
            updatedAt: '2026-12-29T01:05:00.000Z',
          },
        },
      },
    }),
    ApiBadRequestResponse({
      description: messages.SESSION_NOT_FOUND,
      schema: {
        example: {
          statusCode: 400,
          message: messages.SESSION_NOT_FOUND,
        },
      },
    }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );
};

/**
 * Swagger documentation decorator for revoking/logging out a particular session/device.
 */
export const RevokeSessionSwagger = () => {
  return applyDecorators(
    ApiBearerAuth('access-token'),
    ApiParam({
      name: 'id',
      description: 'MongoDB ObjectId of the session to log out.',
      example: '6770a1b2c3d4e5f60718293a',
    }),
    ApiOperation({
      summary: 'Logout from a particular device/session',
      description: 'Revokes the specified active session belonging to the authenticated user so its JWT token can no longer be used.',
    }),
    ApiOkResponse({
      description: messages.SESSION_REVOKED_SUCCESSFULLY,
      schema: {
        example: {
          statusCode: 200,
          message: messages.SESSION_REVOKED_SUCCESSFULLY,
          data: {
            id: '6770a1b2c3d4e5f60718293a',
            isCurrentDevice: false,
          },
        },
      },
    }),
    ApiBadRequestResponse({
      description: messages.SESSION_NOT_FOUND,
      schema: {
        example: {
          statusCode: 400,
          message: messages.SESSION_NOT_FOUND,
        },
      },
    }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );
};

/**
 * Swagger documentation decorator for revoking/logging out all active sessions/devices.
 */
export const RevokeAllSessionsSwagger = () => {
  return applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({
      summary: 'Logout from all devices/sessions',
      description: 'Revokes all active sessions belonging to the authenticated user so every issued JWT token stops working immediately.',
    }),
    ApiOkResponse({
      description: messages.ALL_SESSIONS_REVOKED_SUCCESSFULLY,
      schema: {
        example: {
          statusCode: 200,
          message: messages.ALL_SESSIONS_REVOKED_SUCCESSFULLY,
          data: {
            revokedCount: 3,
          },
        },
      },
    }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );
};
