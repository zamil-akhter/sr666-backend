import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth, ApiForbiddenResponse, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { messages } from 'src/common/helpers/messages';
import { InternalServerErrorSwagger, UnauthorizedSwagger } from 'src/common/helpers/utility';

/**
 * Controller-level Swagger tag decorator for administrative routes.
 */
export const AdminTag = () => {
  return applyDecorators(ApiTags('Admin'));
};

/**
 * Swagger documentation decorator for listing users with cursor-based pagination.
 */
export const GetUsersSwagger = () => {
  return applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({
      summary: 'List all users (Admin only)',
      description: 'Returns users sorted newest first using cursor-based pagination. Pass the returned nextCursor as the cursor query parameter to fetch the next page.',
    }),
    ApiOkResponse({
      description: messages.USERS_FETCHED_SUCCESSFULLY,
      schema: {
        example: {
          statusCode: 200,
          message: messages.USERS_FETCHED_SUCCESSFULLY,
          data: {
            items: [
              {
                id: '676f1c2e9a4b8f1d2c3e4f5a',
                registerAs: 'ACCOUNT',
                role: 'USER',
                accountId: 'demo123',
                email: 'user@sr666.app',
                isPhoneVerified: false,
                isEmailVerified: false,
                agreedToTerms: true,
                agreedToTermsAt: '2026-12-28T08:00:00.000Z',
                socialAccounts: {},
                createdAt: '2026-12-28T08:00:00.000Z',
                updatedAt: '2026-12-28T08:00:00.000Z',
              },
            ],
            pagination: {
              limit: 20,
              nextCursor: '676f1c2e9a4b8f1d2c3e4f5a',
              hasNextPage: true,
            },
          },
        },
      },
    }),
    ApiForbiddenResponse({
      description: messages.FORBIDDEN,
      schema: {
        example: {
          statusCode: 403,
          message: messages.FORBIDDEN,
        },
      },
    }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );
};
