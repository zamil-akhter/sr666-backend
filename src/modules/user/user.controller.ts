import { Controller, Get, Req, Res, UseGuards } from '@nestjs/common';
import type { Response } from 'express';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import type { AuthenticatedRequest } from 'src/common/guards/jwt-auth.guard';
import { messages } from 'src/common/helpers/messages';
import { ResponseHandler } from 'src/common/helpers/response-handler';
import { UserService } from './user.service';
import { GetMeSwagger, UserTag } from './user.swagger';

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
  @UseGuards(JwtAuthGuard)
  @GetMeSwagger()
  async getMe(@Req() req: AuthenticatedRequest, @Res() res: Response) {
    try {
      const result = await this.userService.getMe(req.user.sub);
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
}
