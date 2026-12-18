import { Body, Controller, Get, Param, Patch, Post, Query, Req, Res, UseGuards } from '@nestjs/common';
import type { Response } from 'express';
import { Roles } from 'src/common/decorators/role.decorator';
import { AuthGuard } from 'src/common/guards/auth.guard';
import type { AuthenticatedRequest } from 'src/common/guards/auth.guard';
import { RolesGuard } from 'src/common/guards/role.guard';
import { RoleEnum } from 'src/common/helpers/enum';
import { messages } from 'src/common/helpers/messages';
import { ResponseHandler } from 'src/common/helpers/response-handler';
import { LoginDto } from 'src/modules/auth/dto/login.dto';
import { AdminService } from './admin.service';
import { AdminUserDetailService } from './admin-user-detail.service';
import { AdminLoginSwagger, AdminTag, GetAdminFeedbackByIdSwagger, GetAdminFeedbacksSwagger, GetAdminUserDetailSwagger, GetUserAnalyticsActivitySwagger, GetUserAnalyticsGeographySwagger, GetUserAnalyticsOverviewSwagger, GetUsersSwagger, ReviewFeedbackSwagger } from './admin.swagger';
import { GetAdminFeedbacksQueryDto, ReviewFeedbackDto } from './dto/admin-feedback.dto';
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
}
