import { applyDecorators } from '@nestjs/common';
import { ApiBadRequestResponse, ApiBearerAuth, ApiForbiddenResponse, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { messages } from 'src/common/helpers/messages';
import { InternalServerErrorSwagger, UnauthorizedSwagger } from 'src/common/helpers/utility';

/**
 * Controller-level Swagger tag decorator for administrative routes.
 */
export const AdminTag = () => {
  return applyDecorators(ApiTags('Admin'));
};

/**
 * Swagger documentation decorator for administrator login.
 */
export const AdminLoginSwagger = () => {
  return applyDecorators(
    ApiOperation({
      summary: 'Admin login',
      description: 'Authenticates an administrator using a phone number or account ID and password, verifies the ADMIN role, and returns a signed JWT access token.',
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
              registerAs: 'ACCOUNT',
              role: 'ADMIN',
              accountId: 'admin01',
              email: 'admin@sr666.app',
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
      description: 'Invalid credentials or non-admin account',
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
            ForbiddenRole: {
              summary: 'Account does not have ADMIN role',
              value: {
                statusCode: 400,
                message: messages.FORBIDDEN,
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

export const GetAdminFeedbacksSwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({ summary: 'List all feedbacks (Admin only)', description: 'Returns user feedback submissions with cursor pagination and status/type/search filters.' }),
    ApiOkResponse({ description: messages.FEEDBACKS_FETCHED_SUCCESSFULLY }),
    ApiForbiddenResponse({ description: messages.FORBIDDEN }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );

export const GetAdminFeedbackByIdSwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({ summary: 'Get feedback detail (Admin only)', description: 'Returns a single feedback submission along with user and reviewer summaries.' }),
    ApiOkResponse({ description: messages.FEEDBACK_FETCHED_SUCCESSFULLY }),
    ApiBadRequestResponse({ description: messages.FEEDBACK_NOT_FOUND }),
    ApiForbiddenResponse({ description: messages.FORBIDDEN }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );

export const ReviewFeedbackSwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({
      summary: 'Review feedback (Admin only)',
      description: 'Updates feedback status, rewardAmount, and adminNote. Reward amount is automatically forced to 0 when status is not ADOPTED.',
    }),
    ApiOkResponse({ description: messages.FEEDBACK_REVIEWED_SUCCESSFULLY }),
    ApiBadRequestResponse({ description: messages.FEEDBACK_ALREADY_CLAIMED_CANNOT_MODIFY }),
    ApiForbiddenResponse({ description: messages.FORBIDDEN }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );

export const GetUserAnalyticsOverviewSwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({ summary: 'User analytics overview (Admin only)', description: 'Returns KPI summary, growth series, registration split, theme preferences, and onboarding funnel.' }),
    ApiOkResponse({ description: messages.USER_ANALYTICS_FETCHED_SUCCESSFULLY }),
    ApiForbiddenResponse({ description: messages.FORBIDDEN }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );

export const GetUserAnalyticsGeographySwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({ summary: 'User analytics geography (Admin only)', description: 'Returns unique user counts grouped by country and city from session geo metadata.' }),
    ApiOkResponse({ description: messages.USER_ANALYTICS_FETCHED_SUCCESSFULLY }),
    ApiForbiddenResponse({ description: messages.FORBIDDEN }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );

export const GetUserAnalyticsActivitySwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({ summary: 'User analytics activity (Admin only)', description: 'Returns hourly signups, weekday activity, device/OS breakdown, and weekly cohort retention.' }),
    ApiOkResponse({ description: messages.USER_ANALYTICS_FETCHED_SUCCESSFULLY }),
    ApiForbiddenResponse({ description: messages.FORBIDDEN }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );

export const GetAdminUserDetailSwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({ summary: 'Get complete user profile detail (Admin only)', description: 'Returns safe user profile, active/revoked sessions, security flags, wallet summary, recent feedbacks, and activity counts.' }),
    ApiOkResponse({ description: messages.USER_FETCHED_SUCCESSFULLY }),
    ApiBadRequestResponse({ description: messages.USER_NOT_FOUND }),
    ApiForbiddenResponse({ description: messages.FORBIDDEN }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );

export const GetAdminFindUsLinksSwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({ summary: 'List Find Us links (Admin only)', description: 'Lists official website domains and backup mirror URLs managed for the user Find Us modal.' }),
    ApiOkResponse({ description: messages.FIND_US_LINKS_FETCHED_SUCCESSFULLY }),
    ApiForbiddenResponse({ description: messages.FORBIDDEN }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );

export const CreateAdminFindUsLinkSwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({ summary: 'Create Find Us link (Admin only)', description: 'Adds a new official domain or backup mirror URL.' }),
    ApiOkResponse({ description: messages.FIND_US_LINK_CREATED_SUCCESSFULLY }),
    ApiForbiddenResponse({ description: messages.FORBIDDEN }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );

export const UpdateAdminFindUsLinkSwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({ summary: 'Update Find Us link (Admin only)', description: 'Updates label, URL, type, sort order, or active visibility.' }),
    ApiOkResponse({ description: messages.FIND_US_LINK_UPDATED_SUCCESSFULLY }),
    ApiBadRequestResponse({ description: messages.FIND_US_LINK_NOT_FOUND }),
    ApiForbiddenResponse({ description: messages.FORBIDDEN }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );

export const DeleteAdminFindUsLinkSwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({ summary: 'Delete Find Us link (Admin only)', description: 'Deletes an official domain or backup mirror URL.' }),
    ApiOkResponse({ description: messages.FIND_US_LINK_DELETED_SUCCESSFULLY }),
    ApiBadRequestResponse({ description: messages.FIND_US_LINK_NOT_FOUND }),
    ApiForbiddenResponse({ description: messages.FORBIDDEN }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );

export const ReorderAdminFindUsLinksSwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({ summary: 'Reorder Find Us links (Admin only)', description: 'Persists drag-and-drop sort order for official domains or mirror URLs.' }),
    ApiOkResponse({ description: 'Order updated successfully' }),
    ApiForbiddenResponse({ description: messages.FORBIDDEN }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );

export const CreateAdminMessageSwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({ summary: 'Create Message Center announcement (Admin only)', description: 'Creates a NEWS, NOTICE, or MARQUEE announcement with optional pinning and schedule.' }),
    ApiOkResponse({ description: messages.MESSAGE_CREATED_SUCCESSFULLY }),
    ApiBadRequestResponse({ description: messages.INVALID_MESSAGE_SCHEDULE }),
    ApiForbiddenResponse({ description: messages.FORBIDDEN }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );

export const GetAdminMessagesSwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({ summary: 'List Message Center announcements (Admin only)', description: 'Returns cursor-paginated announcements with filters and per-message read counts.' }),
    ApiOkResponse({ description: messages.MESSAGES_FETCHED_SUCCESSFULLY }),
    ApiForbiddenResponse({ description: messages.FORBIDDEN }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );

export const GetAdminMessageByIdSwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({ summary: 'Get single announcement detail (Admin only)' }),
    ApiOkResponse({ description: messages.MESSAGE_FETCHED_SUCCESSFULLY }),
    ApiBadRequestResponse({ description: messages.MESSAGE_NOT_FOUND }),
    ApiForbiddenResponse({ description: messages.FORBIDDEN }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );

export const UpdateAdminMessageSwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({ summary: 'Update announcement (Admin only)' }),
    ApiOkResponse({ description: messages.MESSAGE_UPDATED_SUCCESSFULLY }),
    ApiBadRequestResponse({ description: messages.MESSAGE_NOT_FOUND }),
    ApiForbiddenResponse({ description: messages.FORBIDDEN }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );

export const ToggleAdminMessagePinSwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({ summary: 'Pin or unpin announcement (Admin only)' }),
    ApiOkResponse({ description: messages.MESSAGE_PIN_UPDATED_SUCCESSFULLY }),
    ApiBadRequestResponse({ description: messages.MESSAGE_NOT_FOUND }),
    ApiForbiddenResponse({ description: messages.FORBIDDEN }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );

export const ToggleAdminMessageStatusSwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({ summary: 'Activate or deactivate announcement (Admin only)' }),
    ApiOkResponse({ description: messages.MESSAGE_STATUS_UPDATED_SUCCESSFULLY }),
    ApiBadRequestResponse({ description: messages.MESSAGE_NOT_FOUND }),
    ApiForbiddenResponse({ description: messages.FORBIDDEN }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );

export const DeleteAdminMessageSwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({ summary: 'Delete announcement (Admin only)', description: 'Deletes the announcement and cascades removal of its read receipts.' }),
    ApiOkResponse({ description: messages.MESSAGE_DELETED_SUCCESSFULLY }),
    ApiBadRequestResponse({ description: messages.MESSAGE_NOT_FOUND }),
    ApiForbiddenResponse({ description: messages.FORBIDDEN }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );

export const GetAdminSupportChannelsSwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({ summary: 'List support channels (Admin only)' }),
    ApiOkResponse({ description: messages.SUPPORT_CHANNELS_FETCHED_SUCCESSFULLY }),
    ApiForbiddenResponse({ description: messages.FORBIDDEN }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );

export const GetAdminSupportChannelByIdSwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({ summary: 'Get support channel detail (Admin only)' }),
    ApiOkResponse({ description: messages.SUPPORT_CHANNEL_FETCHED_SUCCESSFULLY }),
    ApiBadRequestResponse({ description: messages.SUPPORT_CHANNEL_NOT_FOUND }),
    ApiForbiddenResponse({ description: messages.FORBIDDEN }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );

export const CreateAdminSupportChannelSwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({ summary: 'Create support channel (Admin only)', description: 'Platform must be one of WHATSAPP, TELEGRAM, FACEBOOK, INSTAGRAM.' }),
    ApiOkResponse({ description: messages.SUPPORT_CHANNEL_CREATED_SUCCESSFULLY }),
    ApiForbiddenResponse({ description: messages.FORBIDDEN }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );

export const UpdateAdminSupportChannelSwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({ summary: 'Update support channel (Admin only)' }),
    ApiOkResponse({ description: messages.SUPPORT_CHANNEL_UPDATED_SUCCESSFULLY }),
    ApiBadRequestResponse({ description: messages.SUPPORT_CHANNEL_NOT_FOUND }),
    ApiForbiddenResponse({ description: messages.FORBIDDEN }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );

export const ToggleAdminSupportOnlineSwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({ summary: 'Toggle support channel live online status (Admin only)' }),
    ApiOkResponse({ description: messages.SUPPORT_CHANNEL_ONLINE_UPDATED_SUCCESSFULLY }),
    ApiBadRequestResponse({ description: messages.SUPPORT_CHANNEL_NOT_FOUND }),
    ApiForbiddenResponse({ description: messages.FORBIDDEN }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );

export const ToggleAdminSupportStatusSwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({ summary: 'Toggle support channel visibility (Admin only)' }),
    ApiOkResponse({ description: messages.SUPPORT_CHANNEL_STATUS_UPDATED_SUCCESSFULLY }),
    ApiBadRequestResponse({ description: messages.SUPPORT_CHANNEL_NOT_FOUND }),
    ApiForbiddenResponse({ description: messages.FORBIDDEN }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );

export const ReorderAdminSupportChannelsSwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({ summary: 'Reorder support channels (Admin only)' }),
    ApiOkResponse({ description: messages.SUPPORT_CHANNELS_REORDERED_SUCCESSFULLY }),
    ApiForbiddenResponse({ description: messages.FORBIDDEN }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );

export const DeleteAdminSupportChannelSwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({ summary: 'Delete support channel (Admin only)' }),
    ApiOkResponse({ description: messages.SUPPORT_CHANNEL_DELETED_SUCCESSFULLY }),
    ApiBadRequestResponse({ description: messages.SUPPORT_CHANNEL_NOT_FOUND }),
    ApiForbiddenResponse({ description: messages.FORBIDDEN }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );

export const GetAdminFaqsSwagger = () =>
  applyDecorators(ApiBearerAuth('access-token'), ApiOperation({ summary: 'List all FAQs with filters (Admin only)' }), ApiOkResponse({ description: messages.FAQS_FETCHED_SUCCESSFULLY }), ApiForbiddenResponse({ description: messages.FORBIDDEN }), UnauthorizedSwagger(), InternalServerErrorSwagger());

export const GetAdminFaqByIdSwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({ summary: 'Get FAQ details by ID (Admin only)' }),
    ApiOkResponse({ description: messages.FAQ_FETCHED_SUCCESSFULLY }),
    ApiBadRequestResponse({ description: messages.FAQ_NOT_FOUND }),
    ApiForbiddenResponse({ description: messages.FORBIDDEN }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );

export const CreateAdminFaqSwagger = () =>
  applyDecorators(ApiBearerAuth('access-token'), ApiOperation({ summary: 'Create Help Center FAQ (Admin only)' }), ApiOkResponse({ description: messages.FAQ_CREATED_SUCCESSFULLY }), ApiForbiddenResponse({ description: messages.FORBIDDEN }), UnauthorizedSwagger(), InternalServerErrorSwagger());

export const UpdateAdminFaqSwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({ summary: 'Update Help Center FAQ (Admin only)' }),
    ApiOkResponse({ description: messages.FAQ_UPDATED_SUCCESSFULLY }),
    ApiBadRequestResponse({ description: messages.FAQ_NOT_FOUND }),
    ApiForbiddenResponse({ description: messages.FORBIDDEN }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );

export const ToggleAdminFaqStatusSwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({ summary: 'Toggle FAQ visibility (Admin only)' }),
    ApiOkResponse({ description: messages.FAQ_STATUS_UPDATED_SUCCESSFULLY }),
    ApiBadRequestResponse({ description: messages.FAQ_NOT_FOUND }),
    ApiForbiddenResponse({ description: messages.FORBIDDEN }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );

export const ReorderAdminFaqsSwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({ summary: 'Reorder FAQs within a category (Admin only)' }),
    ApiOkResponse({ description: messages.FAQS_REORDERED_SUCCESSFULLY }),
    ApiForbiddenResponse({ description: messages.FORBIDDEN }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );

export const DeleteAdminFaqSwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({ summary: 'Delete Help Center FAQ (Admin only)' }),
    ApiOkResponse({ description: messages.FAQ_DELETED_SUCCESSFULLY }),
    ApiBadRequestResponse({ description: messages.FAQ_NOT_FOUND }),
    ApiForbiddenResponse({ description: messages.FORBIDDEN }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );

export const GetAdminSecurityQuestionsSwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({ summary: 'List all security questions with usage counts (Admin only)' }),
    ApiOkResponse({ description: messages.SECURITY_QUESTIONS_FETCHED_SUCCESSFULLY }),
    ApiForbiddenResponse({ description: messages.FORBIDDEN }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );

export const GetAdminSecurityQuestionByIdSwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({ summary: 'Get security question details with usage count (Admin only)' }),
    ApiOkResponse({ description: messages.SECURITY_QUESTION_FETCHED_SUCCESSFULLY }),
    ApiBadRequestResponse({ description: messages.SECURITY_QUESTION_NOT_FOUND }),
    ApiForbiddenResponse({ description: messages.FORBIDDEN }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );

export const CreateAdminSecurityQuestionSwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({ summary: 'Create immutable security question (Admin only)' }),
    ApiOkResponse({ description: messages.SECURITY_QUESTION_CREATED_SUCCESSFULLY }),
    ApiBadRequestResponse({ description: messages.SECURITY_QUESTION_ALREADY_EXISTS }),
    ApiForbiddenResponse({ description: messages.FORBIDDEN }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );

export const ToggleAdminSecurityQuestionStatusSwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({ summary: 'Toggle security question availability for new users (Admin only)' }),
    ApiOkResponse({ description: messages.SECURITY_QUESTION_STATUS_UPDATED_SUCCESSFULLY }),
    ApiBadRequestResponse({ description: messages.SECURITY_QUESTION_NOT_FOUND }),
    ApiForbiddenResponse({ description: messages.FORBIDDEN }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );

export const ReorderAdminSecurityQuestionsSwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({ summary: 'Reorder security questions (Admin only)' }),
    ApiOkResponse({ description: messages.SECURITY_QUESTIONS_REORDERED_SUCCESSFULLY }),
    ApiForbiddenResponse({ description: messages.FORBIDDEN }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );

export const DeleteAdminSecurityQuestionSwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({ summary: 'Delete unused security question (Admin only — blocked if in use)' }),
    ApiOkResponse({ description: messages.SECURITY_QUESTION_DELETED_SUCCESSFULLY }),
    ApiBadRequestResponse({ description: messages.SECURITY_QUESTION_IN_USE_CANNOT_DELETE }),
    ApiForbiddenResponse({ description: messages.FORBIDDEN }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );

export const GetAdminAuditLogsSwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({ summary: 'List immutable audit logs with filters and cursor pagination (Admin only)' }),
    ApiOkResponse({ description: messages.AUDIT_LOGS_FETCHED_SUCCESSFULLY }),
    ApiForbiddenResponse({ description: messages.FORBIDDEN }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );

export const GetAdminAuditLogSummarySwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({ summary: 'Get audit log KPI counts and distinct filter facets (Admin only)' }),
    ApiOkResponse({ description: messages.AUDIT_LOG_SUMMARY_FETCHED_SUCCESSFULLY }),
    ApiForbiddenResponse({ description: messages.FORBIDDEN }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );

export const GetAdminAuditLogByIdSwagger = () =>
  applyDecorators(
    ApiBearerAuth('access-token'),
    ApiOperation({ summary: 'Get full sanitized audit log snapshot by ID (Admin only)' }),
    ApiOkResponse({ description: messages.AUDIT_LOG_FETCHED_SUCCESSFULLY }),
    ApiBadRequestResponse({ description: messages.AUDIT_LOG_NOT_FOUND }),
    ApiForbiddenResponse({ description: messages.FORBIDDEN }),
    UnauthorizedSwagger(),
    InternalServerErrorSwagger(),
  );
