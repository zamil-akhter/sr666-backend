import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req, Res, UseGuards } from '@nestjs/common';
import type { Response } from 'express';
import { Roles } from 'src/common/decorators/role.decorator';
import { AuthGuard } from 'src/common/guards/auth.guard';
import type { AuthenticatedRequest } from 'src/common/guards/auth.guard';
import { RolesGuard } from 'src/common/guards/role.guard';
import { RoleEnum } from 'src/common/helpers/enum';
import { messages } from 'src/common/helpers/messages';
import { ResponseHandler } from 'src/common/helpers/response-handler';
import { LoginDto } from 'src/modules/auth/dto/login.dto';
import { AdminAuditLogService } from './admin-audit-log.service';
import { AdminFaqService } from './admin-faq.service';
import { AdminFindUsService } from './admin-find-us.service';
import { AdminMessageService } from './admin-message.service';
import { AdminSecurityQuestionService } from './admin-security-question.service';
import { AdminService } from './admin.service';
import { AdminSupportChannelService } from './admin-support-channel.service';
import { AdminUserDetailService } from './admin-user-detail.service';
import {
  AdminLoginSwagger,
  AdminTag,
  CreateAdminFaqSwagger,
  CreateAdminFindUsLinkSwagger,
  CreateAdminMessageSwagger,
  CreateAdminSecurityQuestionSwagger,
  CreateAdminSupportChannelSwagger,
  DeleteAdminFaqSwagger,
  DeleteAdminFindUsLinkSwagger,
  DeleteAdminMessageSwagger,
  DeleteAdminSecurityQuestionSwagger,
  DeleteAdminSupportChannelSwagger,
  GetAdminAuditLogByIdSwagger,
  GetAdminAuditLogsSwagger,
  GetAdminAuditLogSummarySwagger,
  GetAdminFaqByIdSwagger,
  GetAdminFaqsSwagger,
  GetAdminFeedbackByIdSwagger,
  GetAdminFeedbacksSwagger,
  GetAdminFindUsLinksSwagger,
  GetAdminMessageByIdSwagger,
  GetAdminMessagesSwagger,
  GetAdminSecurityQuestionByIdSwagger,
  GetAdminSecurityQuestionsSwagger,
  GetAdminSupportChannelByIdSwagger,
  GetAdminSupportChannelsSwagger,
  GetAdminUserDetailSwagger,
  GetUserAnalyticsActivitySwagger,
  GetUserAnalyticsGeographySwagger,
  GetUserAnalyticsOverviewSwagger,
  GetUsersSwagger,
  ReorderAdminFaqsSwagger,
  ReorderAdminFindUsLinksSwagger,
  ReorderAdminSecurityQuestionsSwagger,
  ReorderAdminSupportChannelsSwagger,
  ReviewFeedbackSwagger,
  ToggleAdminFaqStatusSwagger,
  ToggleAdminMessagePinSwagger,
  ToggleAdminMessageStatusSwagger,
  ToggleAdminSecurityQuestionStatusSwagger,
  ToggleAdminSupportOnlineSwagger,
  ToggleAdminSupportStatusSwagger,
  UpdateAdminFaqSwagger,
  UpdateAdminFindUsLinkSwagger,
  UpdateAdminMessageSwagger,
  UpdateAdminSupportChannelSwagger,
} from './admin.swagger';
import { GetAdminAuditLogsQueryDto } from './dto/audit-log.dto';
import { CreateFaqDto, GetAdminFaqsQueryDto, ReorderFaqsDto, ToggleFaqStatusDto, UpdateFaqDto } from './dto/faq.dto';
import { CreateSecurityQuestionDto, GetAdminSecurityQuestionsQueryDto, ReorderSecurityQuestionsDto, ToggleSecurityQuestionStatusDto } from './dto/security-question.dto';
import { GetAdminFeedbacksQueryDto, ReviewFeedbackDto } from './dto/admin-feedback.dto';
import { CreateAdminMessageDto, GetAdminMessagesQueryDto, ToggleMessagePinDto, ToggleMessageStatusDto, UpdateAdminMessageDto } from './dto/admin-message.dto';
import { CreateFindUsLinkDto, GetAdminFindUsLinksQueryDto, ReorderFindUsLinksDto, UpdateFindUsLinkDto } from './dto/find-us-link.dto';
import { CreateSupportChannelDto, GetAdminSupportChannelsQueryDto, ReorderSupportChannelsDto, ToggleSupportOnlineDto, ToggleSupportStatusDto, UpdateSupportChannelDto } from './dto/support-channel.dto';
import { GetUsersQueryDto } from './dto/get-users-query.dto';
import { UserAnalyticsGeographyDto, UserAnalyticsRangeDto } from './dto/user-analytics.dto';
import { UserAnalyticsService } from './user-analytics.service';

/**
 * Admin controller exposing administrator authentication and privileged endpoints.
 */
@AdminTag()
@Controller('admin')
export class AdminController {
  constructor(
    private readonly adminService: AdminService,
    private readonly adminAuditLogService: AdminAuditLogService,
    private readonly adminFaqService: AdminFaqService,
    private readonly adminFindUsService: AdminFindUsService,
    private readonly adminMessageService: AdminMessageService,
    private readonly adminSecurityQuestionService: AdminSecurityQuestionService,
    private readonly adminSupportChannelService: AdminSupportChannelService,
    private readonly adminUserDetailService: AdminUserDetailService,
    private readonly userAnalyticsService: UserAnalyticsService,
    private readonly responseHandler: ResponseHandler,
  ) {}

  @Post('login')
  @AdminLoginSwagger()
  async login(@Body() dto: LoginDto, @Res() res: Response) {
    try {
      const result = await this.adminService.login(dto);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in admin login:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Get('users')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.ADMIN)
  @GetUsersSwagger()
  async getUsers(@Query() query: GetUsersQueryDto, @Res() res: Response) {
    try {
      const result = await this.adminService.getUsers(query);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in getUsers:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Get('users/analytics/overview')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.ADMIN)
  @GetUserAnalyticsOverviewSwagger()
  async getUserAnalyticsOverview(@Query() query: UserAnalyticsRangeDto, @Res() res: Response) {
    try {
      const result = await this.userAnalyticsService.getOverview(query.range);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in getUserAnalyticsOverview:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Get('users/analytics/geography')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.ADMIN)
  @GetUserAnalyticsGeographySwagger()
  async getUserAnalyticsGeography(@Query() query: UserAnalyticsGeographyDto, @Res() res: Response) {
    try {
      const result = await this.userAnalyticsService.getGeography(query.country);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in getUserAnalyticsGeography:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Get('users/analytics/activity')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.ADMIN)
  @GetUserAnalyticsActivitySwagger()
  async getUserAnalyticsActivity(@Query() query: UserAnalyticsRangeDto, @Res() res: Response) {
    try {
      const result = await this.userAnalyticsService.getActivity(query.range);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in getUserAnalyticsActivity:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Get('users/:id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.ADMIN)
  @GetAdminUserDetailSwagger()
  async getUserDetail(@Param('id') id: string, @Res() res: Response) {
    try {
      const result = await this.adminUserDetailService.getUserDetail(id);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in getUserDetail:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Get('feedbacks')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.ADMIN)
  @GetAdminFeedbacksSwagger()
  async getFeedbacks(@Query() query: GetAdminFeedbacksQueryDto, @Res() res: Response) {
    try {
      const result = await this.adminService.getFeedbacks(query);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in getFeedbacks:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Get('feedbacks/:id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.ADMIN)
  @GetAdminFeedbackByIdSwagger()
  async getFeedbackById(@Param('id') id: string, @Res() res: Response) {
    try {
      const result = await this.adminService.getFeedbackById(id);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in getFeedbackById:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Patch('feedbacks/:id/review')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.ADMIN)
  @ReviewFeedbackSwagger()
  async reviewFeedback(@Req() req: AuthenticatedRequest, @Param('id') id: string, @Body() dto: ReviewFeedbackDto, @Res() res: Response) {
    try {
      const result = await this.adminService.reviewFeedback(req.user._id.toString(), id, dto);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in reviewFeedback:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Get('find-us')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.ADMIN)
  @GetAdminFindUsLinksSwagger()
  async listFindUsLinks(@Query() query: GetAdminFindUsLinksQueryDto, @Res() res: Response) {
    try {
      const result = await this.adminFindUsService.listLinks(query);
      return this.responseHandler.successResponseWithData(res, result.message, result.data);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in listFindUsLinks:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Post('find-us')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.ADMIN)
  @CreateAdminFindUsLinkSwagger()
  async createFindUsLink(@Req() req: AuthenticatedRequest, @Body() dto: CreateFindUsLinkDto, @Res() res: Response) {
    try {
      const result = await this.adminFindUsService.createLink(req.user._id.toString(), dto);
      return this.responseHandler.successResponseWithData(res, result.message, result.data);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in createFindUsLink:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Patch('find-us/reorder')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.ADMIN)
  @ReorderAdminFindUsLinksSwagger()
  async reorderFindUsLinks(@Req() req: AuthenticatedRequest, @Body() dto: ReorderFindUsLinksDto, @Res() res: Response) {
    try {
      const result = await this.adminFindUsService.reorderLinks(req.user._id.toString(), dto);
      return this.responseHandler.successResponseWithData(res, result.message, result.data);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in reorderFindUsLinks:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Patch('find-us/:id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.ADMIN)
  @UpdateAdminFindUsLinkSwagger()
  async updateFindUsLink(@Req() req: AuthenticatedRequest, @Param('id') id: string, @Body() dto: UpdateFindUsLinkDto, @Res() res: Response) {
    try {
      const result = await this.adminFindUsService.updateLink(req.user._id.toString(), id, dto);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in updateFindUsLink:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Delete('find-us/:id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.ADMIN)
  @DeleteAdminFindUsLinkSwagger()
  async deleteFindUsLink(@Req() req: AuthenticatedRequest, @Param('id') id: string, @Res() res: Response) {
    try {
      const result = await this.adminFindUsService.deleteLink(req.user._id.toString(), id);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in deleteFindUsLink:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Post('messages')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.ADMIN)
  @CreateAdminMessageSwagger()
  async createMessage(@Req() req: AuthenticatedRequest, @Body() dto: CreateAdminMessageDto, @Res() res: Response) {
    try {
      const result = await this.adminMessageService.createMessage(req.user._id.toString(), dto);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in createMessage:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Get('messages')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.ADMIN)
  @GetAdminMessagesSwagger()
  async listMessages(@Query() query: GetAdminMessagesQueryDto, @Res() res: Response) {
    try {
      const result = await this.adminMessageService.listMessages(query);
      return this.responseHandler.successResponseWithData(res, result.message, result.data);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in listMessages:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Get('messages/:id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.ADMIN)
  @GetAdminMessageByIdSwagger()
  async getMessageById(@Param('id') id: string, @Res() res: Response) {
    try {
      const result = await this.adminMessageService.getMessageById(id);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in getMessageById:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Patch('messages/:id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.ADMIN)
  @UpdateAdminMessageSwagger()
  async updateMessage(@Req() req: AuthenticatedRequest, @Param('id') id: string, @Body() dto: UpdateAdminMessageDto, @Res() res: Response) {
    try {
      const result = await this.adminMessageService.updateMessage(req.user._id.toString(), id, dto);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in updateMessage:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Patch('messages/:id/pin')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.ADMIN)
  @ToggleAdminMessagePinSwagger()
  async toggleMessagePin(@Req() req: AuthenticatedRequest, @Param('id') id: string, @Body() dto: ToggleMessagePinDto, @Res() res: Response) {
    try {
      const result = await this.adminMessageService.togglePin(req.user._id.toString(), id, dto.isPinned);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in toggleMessagePin:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Patch('messages/:id/status')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.ADMIN)
  @ToggleAdminMessageStatusSwagger()
  async toggleMessageStatus(@Req() req: AuthenticatedRequest, @Param('id') id: string, @Body() dto: ToggleMessageStatusDto, @Res() res: Response) {
    try {
      const result = await this.adminMessageService.toggleStatus(req.user._id.toString(), id, dto.isActive);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in toggleMessageStatus:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Delete('messages/:id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.ADMIN)
  @DeleteAdminMessageSwagger()
  async deleteMessage(@Req() req: AuthenticatedRequest, @Param('id') id: string, @Res() res: Response) {
    try {
      const result = await this.adminMessageService.deleteMessage(req.user._id.toString(), id);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in deleteMessage:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Get('support-channels')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.ADMIN)
  @GetAdminSupportChannelsSwagger()
  async listSupportChannels(@Query() query: GetAdminSupportChannelsQueryDto, @Res() res: Response) {
    try {
      const result = await this.adminSupportChannelService.listChannels(query);
      return this.responseHandler.successResponseWithData(res, result.message, result.data);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in listSupportChannels:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Post('support-channels')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.ADMIN)
  @CreateAdminSupportChannelSwagger()
  async createSupportChannel(@Req() req: AuthenticatedRequest, @Body() dto: CreateSupportChannelDto, @Res() res: Response) {
    try {
      const result = await this.adminSupportChannelService.createChannel(req.user._id.toString(), dto);
      return this.responseHandler.successResponseWithData(res, result.message, result.data);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in createSupportChannel:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Patch('support-channels/reorder')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.ADMIN)
  @ReorderAdminSupportChannelsSwagger()
  async reorderSupportChannels(@Req() req: AuthenticatedRequest, @Body() dto: ReorderSupportChannelsDto, @Res() res: Response) {
    try {
      const result = await this.adminSupportChannelService.reorderChannels(req.user._id.toString(), dto);
      return this.responseHandler.successResponseWithData(res, result.message, result.data);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in reorderSupportChannels:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Get('support-channels/:id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.ADMIN)
  @GetAdminSupportChannelByIdSwagger()
  async getSupportChannelById(@Param('id') id: string, @Res() res: Response) {
    try {
      const result = await this.adminSupportChannelService.getChannelById(id);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in getSupportChannelById:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Patch('support-channels/:id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.ADMIN)
  @UpdateAdminSupportChannelSwagger()
  async updateSupportChannel(@Req() req: AuthenticatedRequest, @Param('id') id: string, @Body() dto: UpdateSupportChannelDto, @Res() res: Response) {
    try {
      const result = await this.adminSupportChannelService.updateChannel(req.user._id.toString(), id, dto);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in updateSupportChannel:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Patch('support-channels/:id/online')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.ADMIN)
  @ToggleAdminSupportOnlineSwagger()
  async toggleSupportOnline(@Req() req: AuthenticatedRequest, @Param('id') id: string, @Body() dto: ToggleSupportOnlineDto, @Res() res: Response) {
    try {
      const result = await this.adminSupportChannelService.toggleOnline(req.user._id.toString(), id, dto.isOnline);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in toggleSupportOnline:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Patch('support-channels/:id/status')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.ADMIN)
  @ToggleAdminSupportStatusSwagger()
  async toggleSupportStatus(@Req() req: AuthenticatedRequest, @Param('id') id: string, @Body() dto: ToggleSupportStatusDto, @Res() res: Response) {
    try {
      const result = await this.adminSupportChannelService.toggleStatus(req.user._id.toString(), id, dto.isActive);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in toggleSupportStatus:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Delete('support-channels/:id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.ADMIN)
  @DeleteAdminSupportChannelSwagger()
  async deleteSupportChannel(@Req() req: AuthenticatedRequest, @Param('id') id: string, @Res() res: Response) {
    try {
      const result = await this.adminSupportChannelService.deleteChannel(req.user._id.toString(), id);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in deleteSupportChannel:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Get('faqs')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.ADMIN)
  @GetAdminFaqsSwagger()
  async getAdminFaqs(@Query() query: GetAdminFaqsQueryDto, @Res() res: Response) {
    try {
      const result = await this.adminFaqService.listFaqs(query);
      return this.responseHandler.successResponseWithData(res, result.message, result.data);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in getAdminFaqs:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Post('faqs')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.ADMIN)
  @CreateAdminFaqSwagger()
  async createFaq(@Req() req: AuthenticatedRequest, @Body() dto: CreateFaqDto, @Res() res: Response) {
    try {
      const result = await this.adminFaqService.createFaq(req.user._id.toString(), dto);
      return this.responseHandler.successResponseWithData(res, result.message, result.data);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in createFaq:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Patch('faqs/reorder')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.ADMIN)
  @ReorderAdminFaqsSwagger()
  async reorderFaqs(@Req() req: AuthenticatedRequest, @Body() dto: ReorderFaqsDto, @Res() res: Response) {
    try {
      const result = await this.adminFaqService.reorderFaqs(req.user._id.toString(), dto);
      return this.responseHandler.successResponseWithData(res, result.message, result.data);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in reorderFaqs:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Get('faqs/:id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.ADMIN)
  @GetAdminFaqByIdSwagger()
  async getAdminFaqById(@Param('id') id: string, @Res() res: Response) {
    try {
      const result = await this.adminFaqService.getFaqById(id);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in getAdminFaqById:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Patch('faqs/:id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.ADMIN)
  @UpdateAdminFaqSwagger()
  async updateFaq(@Req() req: AuthenticatedRequest, @Param('id') id: string, @Body() dto: UpdateFaqDto, @Res() res: Response) {
    try {
      const result = await this.adminFaqService.updateFaq(req.user._id.toString(), id, dto);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in updateFaq:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Patch('faqs/:id/status')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.ADMIN)
  @ToggleAdminFaqStatusSwagger()
  async toggleFaqStatus(@Req() req: AuthenticatedRequest, @Param('id') id: string, @Body() dto: ToggleFaqStatusDto, @Res() res: Response) {
    try {
      const result = await this.adminFaqService.toggleStatus(req.user._id.toString(), id, dto.isActive);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in toggleFaqStatus:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Delete('faqs/:id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.ADMIN)
  @DeleteAdminFaqSwagger()
  async deleteFaq(@Req() req: AuthenticatedRequest, @Param('id') id: string, @Res() res: Response) {
    try {
      const result = await this.adminFaqService.deleteFaq(req.user._id.toString(), id);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in deleteFaq:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Get('security-questions')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.ADMIN)
  @GetAdminSecurityQuestionsSwagger()
  async getAdminSecurityQuestions(@Query() query: GetAdminSecurityQuestionsQueryDto, @Res() res: Response) {
    try {
      const result = await this.adminSecurityQuestionService.listQuestions(query);
      return this.responseHandler.successResponseWithData(res, result.message, result.data);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in getAdminSecurityQuestions:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Post('security-questions')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.ADMIN)
  @CreateAdminSecurityQuestionSwagger()
  async createSecurityQuestion(@Req() req: AuthenticatedRequest, @Body() dto: CreateSecurityQuestionDto, @Res() res: Response) {
    try {
      const result = await this.adminSecurityQuestionService.createQuestion(req.user._id.toString(), dto);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in createSecurityQuestion:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Patch('security-questions/reorder')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.ADMIN)
  @ReorderAdminSecurityQuestionsSwagger()
  async reorderSecurityQuestions(@Req() req: AuthenticatedRequest, @Body() dto: ReorderSecurityQuestionsDto, @Res() res: Response) {
    try {
      const result = await this.adminSecurityQuestionService.reorderQuestions(req.user._id.toString(), dto);
      return this.responseHandler.successResponseWithData(res, result.message, result.data);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in reorderSecurityQuestions:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Get('security-questions/:id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.ADMIN)
  @GetAdminSecurityQuestionByIdSwagger()
  async getAdminSecurityQuestionById(@Param('id') id: string, @Res() res: Response) {
    try {
      const result = await this.adminSecurityQuestionService.getQuestionById(id);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in getAdminSecurityQuestionById:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Patch('security-questions/:id/status')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.ADMIN)
  @ToggleAdminSecurityQuestionStatusSwagger()
  async toggleSecurityQuestionStatus(@Req() req: AuthenticatedRequest, @Param('id') id: string, @Body() dto: ToggleSecurityQuestionStatusDto, @Res() res: Response) {
    try {
      const result = await this.adminSecurityQuestionService.toggleStatus(req.user._id.toString(), id, dto.isActive);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in toggleSecurityQuestionStatus:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Delete('security-questions/:id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.ADMIN)
  @DeleteAdminSecurityQuestionSwagger()
  async deleteSecurityQuestion(@Req() req: AuthenticatedRequest, @Param('id') id: string, @Res() res: Response) {
    try {
      const result = await this.adminSecurityQuestionService.deleteQuestion(req.user._id.toString(), id);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in deleteSecurityQuestion:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Get('audit-logs/summary')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.ADMIN)
  @GetAdminAuditLogSummarySwagger()
  async getAdminAuditLogSummary(@Res() res: Response) {
    try {
      const result = await this.adminAuditLogService.getSummary();
      return this.responseHandler.successResponseWithData(res, result.message, result.data);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in getAdminAuditLogSummary:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Get('audit-logs')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.ADMIN)
  @GetAdminAuditLogsSwagger()
  async getAdminAuditLogs(@Query() query: GetAdminAuditLogsQueryDto, @Res() res: Response) {
    try {
      const result = await this.adminAuditLogService.listAuditLogs(query);
      return this.responseHandler.successResponseWithData(res, result.message, result.data);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in getAdminAuditLogs:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Get('audit-logs/:id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.ADMIN)
  @GetAdminAuditLogByIdSwagger()
  async getAdminAuditLogById(@Param('id') id: string, @Res() res: Response) {
    try {
      const result = await this.adminAuditLogService.getAuditLogById(id);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in getAdminAuditLogById:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }
}
