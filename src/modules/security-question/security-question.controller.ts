import { Body, Controller, Get, Param, Post, Req, Res, UseGuards } from '@nestjs/common';
import { ApiBadRequestResponse, ApiBearerAuth, ApiOkResponse, ApiOperation, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
import type { Response } from 'express';
import { Roles } from 'src/common/decorators/role.decorator';
import { AuthGuard } from 'src/common/guards/auth.guard';
import type { AuthenticatedRequest } from 'src/common/guards/auth.guard';
import { RolesGuard } from 'src/common/guards/role.guard';
import { RoleEnum } from 'src/common/helpers/enum';
import { messages } from 'src/common/helpers/messages';
import { ResponseHandler } from 'src/common/helpers/response-handler';
import { SaveUserSecurityQuestionDto } from './dto/save-user-security-question.dto';
import { SecurityQuestionService } from './security-question.service';

/**
 * Controller serving active security questions and authenticated user security-question setup.
 */
@ApiTags('Security Questions')
@Controller('security-questions')
export class SecurityQuestionController {
  constructor(
    private readonly securityQuestionService: SecurityQuestionService,
    private readonly responseHandler: ResponseHandler,
  ) {}

  @Get()
  @ApiOperation({ summary: 'List active security questions' })
  @ApiOkResponse({ description: messages.SECURITY_QUESTIONS_FETCHED_SUCCESSFULLY })
  async listActiveQuestions(@Res() res: Response) {
    try {
      const result = await this.securityQuestionService.listActiveQuestions();
      return this.responseHandler.successResponseWithData(res, result.message, result.data);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in listActiveQuestions:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Get('me')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.USER, RoleEnum.ADMIN)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Get authenticated user selected security question status' })
  @ApiOkResponse({ description: messages.SECURITY_QUESTION_FETCHED_SUCCESSFULLY })
  @ApiUnauthorizedResponse({ description: messages.UNAUTHORIZED })
  async getMySecurityQuestion(@Req() req: AuthenticatedRequest, @Res() res: Response) {
    try {
      const result = await this.securityQuestionService.getMySecurityQuestion(req.user._id.toString());
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in getMySecurityQuestion:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Post('me')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.USER, RoleEnum.ADMIN)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Save or update authenticated user security question and answer' })
  @ApiOkResponse({ description: messages.SECURITY_QUESTION_SAVED_SUCCESSFULLY })
  @ApiBadRequestResponse({ description: messages.SECURITY_QUESTION_NOT_FOUND })
  @ApiUnauthorizedResponse({ description: messages.UNAUTHORIZED })
  async saveMySecurityQuestion(@Req() req: AuthenticatedRequest, @Body() dto: SaveUserSecurityQuestionDto, @Res() res: Response) {
    try {
      const result = await this.securityQuestionService.saveMySecurityQuestion(req.user._id.toString(), dto);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in saveMySecurityQuestion:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get active security question by ID' })
  @ApiOkResponse({ description: messages.SECURITY_QUESTION_FETCHED_SUCCESSFULLY })
  @ApiBadRequestResponse({ description: messages.SECURITY_QUESTION_NOT_FOUND })
  async getActiveQuestionById(@Param('id') id: string, @Res() res: Response) {
    try {
      const result = await this.securityQuestionService.getActiveQuestionById(id);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in getActiveQuestionById:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }
}
