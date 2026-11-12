import { ApiResponse } from '@nestjs/swagger';
import { messages } from './messages';

/**
 * Reusable Swagger decorator for 401 Unauthorized responses.
 */
export const UnauthorizedSwagger = () => {
  return ApiResponse({
    status: 401,
    description: messages.UNAUTHORIZED,
    schema: {
      example: {
        statusCode: 401,
        message: messages.UNAUTHORIZED,
      },
    },
  });
};

/**
 * Reusable Swagger decorator for 500 Internal Server Error responses.
 */
export const InternalServerErrorSwagger = () => {
  return ApiResponse({
    status: 500,
    description: messages.INTERNAL_SERVER_ERROR,
    schema: {
      example: {
        statusCode: 500,
        error: messages.INTERNAL_SERVER_ERROR,
        message: messages.INTERNAL_SERVER_ERROR,
      },
    },
  });
};
