import { applyDecorators } from '@nestjs/common';
import { ApiBadRequestResponse, ApiBearerAuth, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { messages } from 'src/common/helpers/messages';
import { InternalServerErrorSwagger, UnauthorizedSwagger } from 'src/common/helpers/utility';

export const MessageCenterTag = () => applyDecorators(ApiTags('Message Center'));

export const GetMessagesSwagger = () =>
  applyDecorators(
    ApiOperation({
      summary: 'List active Message Center announcements',
      description: 'Public endpoint (with optional Bearer auth) returning active, scheduled NEWS, NOTICE, or MARQUEE messages. Pass archived=true (authenticated) to list archived items.',
    }),
    ApiOkResponse({ description: messages.MESSAGES_FETCHED_SUCCESSFULLY }),
    InternalServerErrorSwagger(),
  );

export const GetUnreadCountSwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({
      summary: 'Get unread message counts by type',
      description: 'Returns total unread count excluding archived and deleted messages.',
    }),
    ApiOkResponse({ description: messages.UNREAD_COUNT_FETCHED_SUCCESSFULLY }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );

export const GetMessageByIdSwagger = () => applyDecorators(ApiOperation({ summary: 'Get active message details' }), ApiOkResponse({ description: messages.MESSAGE_FETCHED_SUCCESSFULLY }), ApiBadRequestResponse({ description: messages.MESSAGE_NOT_FOUND }), InternalServerErrorSwagger());

export const MarkMessageReadSwagger = () =>
  applyDecorators(ApiBearerAuth('access-token'), ApiOperation({ summary: 'Mark a message as read' }), ApiOkResponse({ description: messages.MESSAGE_MARKED_READ_SUCCESSFULLY }), ApiBadRequestResponse({ description: messages.MESSAGE_NOT_FOUND }), UnauthorizedSwagger(), InternalServerErrorSwagger());

export const MarkMessageUnreadSwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({ summary: 'Mark a message as unread' }),
    ApiOkResponse({ description: messages.MESSAGE_MARKED_UNREAD_SUCCESSFULLY }),
    ApiBadRequestResponse({ description: messages.INVALID_MESSAGE_ID }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );

export const ArchiveMessageSwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({ summary: 'Archive a message for the authenticated user' }),
    ApiOkResponse({ description: messages.MESSAGE_ARCHIVED_SUCCESSFULLY }),
    ApiBadRequestResponse({ description: messages.MESSAGE_NOT_FOUND }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );

export const UnarchiveMessageSwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({ summary: 'Unarchive a message back into the inbox' }),
    ApiOkResponse({ description: messages.MESSAGE_UNARCHIVED_SUCCESSFULLY }),
    ApiBadRequestResponse({ description: messages.INVALID_MESSAGE_ID }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );

export const DeleteUserMessageSwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({ summary: 'Soft-delete a message for the authenticated user only' }),
    ApiOkResponse({ description: messages.MESSAGE_USER_DELETED_SUCCESSFULLY }),
    ApiBadRequestResponse({ description: messages.MESSAGE_NOT_FOUND }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );

export const MarkAllMessagesReadSwagger = () =>
  applyDecorators(ApiBearerAuth('access-token'), ApiOperation({ summary: 'Mark all active inbox messages as read (optionally filtered by type)' }), ApiOkResponse({ description: messages.ALL_MESSAGES_MARKED_READ_SUCCESSFULLY }), UnauthorizedSwagger(), InternalServerErrorSwagger());
