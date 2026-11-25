import { Body, Controller, Delete, Get, Param, Post, Req, Res, UseGuards } from '@nestjs/common';
import type { Request, Response } from 'express';
import { AuthGuard } from 'src/common/guards/auth.guard';
import type { AuthenticatedRequest } from 'src/common/guards/auth.guard';
import { messages } from 'src/common/helpers/messages';
import { ResponseHandler } from 'src/common/helpers/response-handler';
import { AuthService } from './auth.service';
import { AuthTag, LoginSwagger, RegisterSwagger, RevokeAllSessionsSwagger, RevokeSessionSwagger, SessionByIdSwagger, SessionsSwagger } from './auth.swagger';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

/**
 * Authentication controller exposing registration, login, and session listing endpoints.
 */
@AuthTag()
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly responseHandler: ResponseHandler,
  ) {}

  @Post('register')
  @RegisterSwagger()
  async register(@Body() dto: RegisterDto, @Req() req: Request, @Res() res: Response) {
    try {
      const result = await this.authService.register(dto, req);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in register:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Post('login')
  @LoginSwagger()
  async login(@Body() dto: LoginDto, @Req() req: Request, @Res() res: Response) {
    try {
      const result = await this.authService.login(dto, req);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in login:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Get('sessions')
  @UseGuards(AuthGuard)
  @SessionsSwagger()
  async getSessions(@Req() req: AuthenticatedRequest, @Res() res: Response) {
    try {
      const result = await this.authService.getSessions(req.user._id.toString(), req.sessionId);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in getSessions:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Get('sessions/:id')
  @UseGuards(AuthGuard)
  @SessionByIdSwagger()
  async getSessionById(@Param('id') id: string, @Req() req: AuthenticatedRequest, @Res() res: Response) {
    try {
      const result = await this.authService.getSessionById(req.user._id.toString(), id, req.sessionId);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in getSessionById:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Delete('sessions')
  @UseGuards(AuthGuard)
  @RevokeAllSessionsSwagger()
  async revokeAllSessions(@Req() req: AuthenticatedRequest, @Res() res: Response) {
    try {
      const result = await this.authService.revokeAllSessions(req.user._id.toString());
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in revokeAllSessions:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Delete('sessions/:id')
  @UseGuards(AuthGuard)
  @RevokeSessionSwagger()
  async revokeSession(@Param('id') id: string, @Req() req: AuthenticatedRequest, @Res() res: Response) {
    try {
      const result = await this.authService.revokeSession(req.user._id.toString(), id, req.sessionId);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in revokeSession:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }
}
