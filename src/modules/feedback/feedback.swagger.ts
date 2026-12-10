import { applyDecorators } from '@nestjs/common';
import { ApiBadRequestResponse, ApiBearerAuth, ApiBody, ApiConsumes, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { messages } from 'src/common/helpers/messages';
import { InternalServerErrorSwagger, UnauthorizedSwagger } from 'src/common/helpers/utility';

export const FeedbackTag = () => applyDecorators(ApiTags('Feedback'));

export const UploadFeedbackAttachmentSwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({
      summary: 'Upload feedback attachment',
      description: 'Uploads a PNG/JPG/JPEG image (max 10MB) or MP4 video (max 20MB) and returns attachment metadata for POST /feedback.',
    }),
    ApiConsumes('multipart/form-data'),
    ApiBody({
      schema: {
        type: 'object',
        properties: {
          file: { type: 'string', format: 'binary' },
        },
        required: ['file'],
      },
    }),
    ApiOkResponse({
      description: messages.FEEDBACK_UPLOADED_SUCCESSFULLY,
      schema: {
        example: {
          statusCode: 200,
          message: messages.FEEDBACK_UPLOADED_SUCCESSFULLY,
          data: {
            url: '/uploads/feedback/1765260000000-ab12cd34.png',
            kind: 'IMAGE',
            name: 'screenshot.png',
            sizeBytes: 245120,
          },
        },
      },
    }),
    ApiBadRequestResponse({ description: messages.FEEDBACK_ATTACHMENT_INVALID_TYPE }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );

export const CreateFeedbackSwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({ summary: 'Submit feedback', description: 'Creates a new feedback entry for the authenticated user with optional uploaded attachments.' }),
    ApiOkResponse({ description: messages.FEEDBACK_CREATED_SUCCESSFULLY }),
    ApiBadRequestResponse({ description: 'Validation failed' }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );

export const GetMyFeedbacksSwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({ summary: 'List my feedbacks', description: 'Returns the authenticated user feedback history using cursor-based pagination.' }),
    ApiOkResponse({ description: messages.FEEDBACKS_FETCHED_SUCCESSFULLY }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );

export const GetMyFeedbackByIdSwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({ summary: 'Get feedback detail', description: 'Returns a single feedback record owned by the authenticated user.' }),
    ApiOkResponse({ description: messages.FEEDBACK_FETCHED_SUCCESSFULLY }),
    ApiBadRequestResponse({ description: messages.FEEDBACK_NOT_FOUND }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );

export const ClaimFeedbackRewardSwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({
      summary: 'Claim adopted feedback reward',
      description: 'Atomically credits an ADOPTED feedback reward to the user wallet and writes a FEEDBACK_REWARD transaction.',
    }),
    ApiOkResponse({ description: messages.FEEDBACK_REWARD_CLAIMED_SUCCESSFULLY }),
    ApiBadRequestResponse({ description: messages.FEEDBACK_NOT_ADOPTED }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );

export const DeleteFeedbackSwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({
      summary: 'Delete pending feedback',
      description: 'Allows the authenticated user to delete their own feedback only while its status is PENDING.',
    }),
    ApiOkResponse({ description: messages.FEEDBACK_DELETED_SUCCESSFULLY }),
    ApiBadRequestResponse({ description: messages.FEEDBACK_DELETE_PENDING_ONLY }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );
