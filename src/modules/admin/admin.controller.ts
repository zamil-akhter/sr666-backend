import { Controller, Get, Query, Res, UseGuards } from '@nestjs/common';
import type { Response } from 'express';
import { Roles } from 'src/common/decorators/role.decorator';
import { AuthGuard } from 'src/common/guards/auth.guard';
import { RolesGuard } from 'src/common/guards/role.guard';
import { RoleEnum } from 'src/common/helpers/enum';
import { messages } from 'src/common/helpers/messages';
import { ResponseHandler } from 'src/common/helpers/response-handler';
import { AdminService } from './admin.service';
import { AdminTag, GetUsersSwagger } from './admin.swagger';
import { GetUsersQueryDto } from './dto/get-users-query.dto';

/**
 * Admin controller exposing privileged user listing and management endpoints.
 */
@AdminTag()
@Controller('admin')
@UseGuards(AuthGuard, RolesGuard)
@Roles(RoleEnum.ADMIN)
export class AdminController {
  constructor(
    private readonly adminService: AdminService,
    private readonly responseHandler: ResponseHandler,
  ) {}

  @Get('users')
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
}
