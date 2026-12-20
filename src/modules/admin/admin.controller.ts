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
import { AdminFindUsService } from './admin-find-us.service';
import { AdminService } from './admin.service';
import { AdminUserDetailService } from './admin-user-detail.service';
import {
  AdminLoginSwagger,
  AdminTag,
  CreateAdminFindUsLinkSwagger,
  DeleteAdminFindUsLinkSwagger,
  GetAdminFeedbackByIdSwagger,
  GetAdminFeedbacksSwagger,
  GetAdminFindUsLinksSwagger,
  GetAdminUserDetailSwagger,
  GetUserAnalyticsActivitySwagger,
  GetUserAnalyticsGeographySwagger,
  GetUserAnalyticsOverviewSwagger,
  GetUsersSwagger,
  ReorderAdminFindUsLinksSwagger,
  ReviewFeedbackSwagger,
  UpdateAdminFindUsLinkSwagger,
} from './admin.swagger';
import { GetAdminFeedbacksQueryDto, ReviewFeedbackDto } from './dto/admin-feedback.dto';
import { CreateFindUsLinkDto, GetAdminFindUsLinksQueryDto, ReorderFindUsLinksDto, UpdateFindUsLinkDto } from './dto/find-us-link.dto';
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
    private readonly adminFindUsService: AdminFindUsService,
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
}
