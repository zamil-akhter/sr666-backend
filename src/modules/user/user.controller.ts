import { Body, Controller, Get, Patch, Post, Req, Res, UseGuards } from '@nestjs/common';
import type { Response } from 'express';
import { Roles } from 'src/common/decorators/role.decorator';
import { AuthGuard } from 'src/common/guards/auth.guard';
import type { AuthenticatedRequest } from 'src/common/guards/auth.guard';
import { RolesGuard } from 'src/common/guards/role.guard';
import { RoleEnum } from 'src/common/helpers/enum';
import { messages } from 'src/common/helpers/messages';
import { ResponseHandler } from 'src/common/helpers/response-handler';
import { ChangePasswordDto } from './dto/change-password.dto';
import { SetWithdrawalPasswordDto } from './dto/set-withdrawal-password.dto';
import { UpdateMeDto } from './dto/update-me.dto';
import { UserService } from './user.service';
import { ChangePasswordSwagger, GetMeSwagger, GetWithdrawalPasswordStatusSwagger, SetWithdrawalPasswordSwagger, UpdateMeSwagger, UserTag } from './user.swagger';

/**
 * User controller exposing authenticated user profile endpoints.
 */
@UserTag()
@Controller('user')
export class UserController {
  constructor(
    private readonly userService: UserService,
    private readonly responseHandler: ResponseHandler,
  ) {}

  @Get('me')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.USER, RoleEnum.ADMIN)
  @GetMeSwagger()
  async getMe(@Req() req: AuthenticatedRequest, @Res() res: Response) {
    try {
      const result = await this.userService.getMe(req.user._id.toString());
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in getMe:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Patch('me')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.USER, RoleEnum.ADMIN)
  @UpdateMeSwagger()
  async updateMe(@Req() req: AuthenticatedRequest, @Body() dto: UpdateMeDto, @Res() res: Response) {
    try {
      const result = await this.userService.updateMe(req.user._id.toString(), dto);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in updateMe:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Get('me/withdrawal-password')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.USER, RoleEnum.ADMIN)
  @GetWithdrawalPasswordStatusSwagger()
  async getWithdrawalPasswordStatus(@Req() req: AuthenticatedRequest, @Res() res: Response) {
    try {
      const result = await this.userService.getWithdrawalPasswordStatus(req.user._id.toString());
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in getWithdrawalPasswordStatus:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Post('me/withdrawal-password')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.USER, RoleEnum.ADMIN)
  @SetWithdrawalPasswordSwagger()
  async setWithdrawalPassword(@Req() req: AuthenticatedRequest, @Body() dto: SetWithdrawalPasswordDto, @Res() res: Response) {
    try {
      const result = await this.userService.setWithdrawalPassword(req.user._id.toString(), dto);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in setWithdrawalPassword:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Post('me/change-password')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.USER, RoleEnum.ADMIN)
  @ChangePasswordSwagger()
  async changePassword(@Req() req: AuthenticatedRequest, @Body() dto: ChangePasswordDto, @Res() res: Response) {
    try {
      const result = await this.userService.changePassword(req.user._id.toString(), dto);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in changePassword:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }
}
