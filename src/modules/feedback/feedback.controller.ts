import { BadRequestException, Body, Controller, Delete, Get, Param, Post, Query, Req, Res, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import { mkdirSync } from 'node:fs';
import { extname, join } from 'node:path';
import { diskStorage } from 'multer';
import { Roles } from 'src/common/decorators/role.decorator';
import { AuthGuard } from 'src/common/guards/auth.guard';
import type { AuthenticatedRequest } from 'src/common/guards/auth.guard';
import { RolesGuard } from 'src/common/guards/role.guard';
import { RoleEnum } from 'src/common/helpers/enum';
import { messages } from 'src/common/helpers/messages';
import { ResponseHandler } from 'src/common/helpers/response-handler';
import { CreateFeedbackDto, GetMyFeedbacksQueryDto } from './dto/feedback.dto';
import { ALLOWED_IMAGE_MIME_TYPES, ALLOWED_VIDEO_MIME_TYPES, FEEDBACK_VIDEO_MAX_BYTES, FeedbackService } from './feedback.service';
import type { UploadedFeedbackFile } from './feedback.service';
import { ClaimFeedbackRewardSwagger, CreateFeedbackSwagger, DeleteFeedbackSwagger, FeedbackTag, GetMyFeedbackByIdSwagger, GetMyFeedbacksSwagger, UploadFeedbackAttachmentSwagger } from './feedback.swagger';

const FEEDBACK_UPLOAD_DIR = join(process.cwd(), 'uploads', 'feedback');
mkdirSync(FEEDBACK_UPLOAD_DIR, { recursive: true });

/**
 * Feedback controller exposing user feedback upload and submission endpoints.
 */
@FeedbackTag()
@Controller('feedback')
export class FeedbackController {
  constructor(
    private readonly feedbackService: FeedbackService,
    private readonly responseHandler: ResponseHandler,
  ) {}

  @Post('upload')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.USER, RoleEnum.ADMIN)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (_req, _file, cb) => cb(null, FEEDBACK_UPLOAD_DIR),
        filename: (_req, file, cb) => {
          const ext = extname(file.originalname).toLowerCase() || '.bin';
          const random = Math.random().toString(36).slice(2, 10);
          cb(null, `${Date.now()}-${random}${ext}`);
        },
      }),
      limits: { fileSize: FEEDBACK_VIDEO_MAX_BYTES },
      fileFilter: (_req, file, cb) => {
        if (ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype) || ALLOWED_VIDEO_MIME_TYPES.has(file.mimetype)) {
          cb(null, true);
          return;
        }
        cb(new BadRequestException({ statusCode: 400, message: messages.FEEDBACK_ATTACHMENT_INVALID_TYPE }), false);
      },
    }),
  )
  @UploadFeedbackAttachmentSwagger()
  async uploadAttachment(@UploadedFile() file: UploadedFeedbackFile | undefined, @Res() res: Response) {
    try {
      const result = await this.feedbackService.processUploadedAttachment(file);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in uploadAttachment:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Post()
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.USER, RoleEnum.ADMIN)
  @CreateFeedbackSwagger()
  async createFeedback(@Req() req: AuthenticatedRequest, @Body() dto: CreateFeedbackDto, @Res() res: Response) {
    try {
      const result = await this.feedbackService.createFeedback(req.user._id.toString(), dto);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in createFeedback:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Get('me')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.USER, RoleEnum.ADMIN)
  @GetMyFeedbacksSwagger()
  async getMyFeedbacks(@Req() req: AuthenticatedRequest, @Query() query: GetMyFeedbacksQueryDto, @Res() res: Response) {
    try {
      const result = await this.feedbackService.getMyFeedbacks(req.user._id.toString(), query);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in getMyFeedbacks:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Get(':id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.USER, RoleEnum.ADMIN)
  @GetMyFeedbackByIdSwagger()
  async getMyFeedbackById(@Req() req: AuthenticatedRequest, @Param('id') id: string, @Res() res: Response) {
    try {
      const result = await this.feedbackService.getMyFeedbackById(req.user._id.toString(), id);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in getMyFeedbackById:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Post(':id/claim')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.USER, RoleEnum.ADMIN)
  @ClaimFeedbackRewardSwagger()
  async claimFeedbackReward(@Req() req: AuthenticatedRequest, @Param('id') id: string, @Res() res: Response) {
    try {
      const result = await this.feedbackService.claimFeedbackReward(req.user._id.toString(), id);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in claimFeedbackReward:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Delete(':id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.USER, RoleEnum.ADMIN)
  @DeleteFeedbackSwagger()
  async deleteMyFeedback(@Req() req: AuthenticatedRequest, @Param('id') id: string, @Res() res: Response) {
    try {
      const result = await this.feedbackService.deleteMyFeedback(req.user._id.toString(), id);
      if (result.success) {
        return this.responseHandler.successResponse(res, result.message);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in deleteMyFeedback:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }
}
