import { Body, Controller, Delete, Get, Param, Post, Query, Req, Res, UseGuards } from '@nestjs/common';
import type { Response } from 'express';
import { Public } from 'src/common/decorators/public.decorator';
import { AuthGuard } from 'src/common/guards/auth.guard';
import type { AuthenticatedRequest } from 'src/common/guards/auth.guard';
import { messages } from 'src/common/helpers/messages';
import { ResponseHandler } from 'src/common/helpers/response-handler';
import { GetMessagesQueryDto, MarkAllMessagesReadDto } from './dto/message-center.dto';
import { MessageCenterService } from './message-center.service';
import { ArchiveMessageSwagger, DeleteUserMessageSwagger, GetMessageByIdSwagger, GetMessagesSwagger, GetUnreadCountSwagger, MarkAllMessagesReadSwagger, MarkMessageReadSwagger, MarkMessageUnreadSwagger, MessageCenterTag, UnarchiveMessageSwagger } from './message-center.swagger';

/**
 * User-facing Message Center controller serving NEWS, NOTICE, and MARQUEE
 * announcements with read/unread, archive/unarchive, and soft-delete actions.
 */
@MessageCenterTag()
@Controller('messages')
export class MessageCenterController {
  constructor(
    private readonly messageCenterService: MessageCenterService,
    private readonly responseHandler: ResponseHandler,
  ) {}

  @Get()
  @Public()
  @UseGuards(AuthGuard)
  @GetMessagesSwagger()
  async listMessages(@Req() req: AuthenticatedRequest, @Query() query: GetMessagesQueryDto, @Res() res: Response) {
    try {
      const userId = req.user?._id?.toString();
      const result = await this.messageCenterService.listMessages(query, userId);
      return this.responseHandler.successResponseWithData(res, result.message, result.data);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in listMessages:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Get('unread-count')
  @UseGuards(AuthGuard)
  @GetUnreadCountSwagger()
  async getUnreadCount(@Req() req: AuthenticatedRequest, @Res() res: Response) {
    try {
      const result = await this.messageCenterService.getUnreadCount(req.user._id.toString());
      return this.responseHandler.successResponseWithData(res, result.message, result.data);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in getUnreadCount:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Post('read-all')
  @UseGuards(AuthGuard)
  @MarkAllMessagesReadSwagger()
  async markAllAsRead(@Req() req: AuthenticatedRequest, @Body() dto: MarkAllMessagesReadDto, @Res() res: Response) {
    try {
      const result = await this.messageCenterService.markAllAsRead(req.user._id.toString(), dto.type);
      return this.responseHandler.successResponseWithData(res, result.message, result.data);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in markAllAsRead:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Get(':id')
  @Public()
  @UseGuards(AuthGuard)
  @GetMessageByIdSwagger()
  async getMessageById(@Req() req: AuthenticatedRequest, @Param('id') id: string, @Res() res: Response) {
    try {
      const userId = req.user?._id?.toString();
      const result = await this.messageCenterService.getMessageById(id, userId);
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

  @Post(':id/read')
  @UseGuards(AuthGuard)
  @MarkMessageReadSwagger()
  async markAsRead(@Req() req: AuthenticatedRequest, @Param('id') id: string, @Res() res: Response) {
    try {
      const result = await this.messageCenterService.markAsRead(req.user._id.toString(), id);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in markAsRead:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Delete(':id/read')
  @UseGuards(AuthGuard)
  @MarkMessageUnreadSwagger()
  async markAsUnread(@Req() req: AuthenticatedRequest, @Param('id') id: string, @Res() res: Response) {
    try {
      const result = await this.messageCenterService.markAsUnread(req.user._id.toString(), id);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in markAsUnread:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Post(':id/archive')
  @UseGuards(AuthGuard)
  @ArchiveMessageSwagger()
  async archiveMessage(@Req() req: AuthenticatedRequest, @Param('id') id: string, @Res() res: Response) {
    try {
      const result = await this.messageCenterService.archiveMessage(req.user._id.toString(), id);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in archiveMessage:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Delete(':id/archive')
  @UseGuards(AuthGuard)
  @UnarchiveMessageSwagger()
  async unarchiveMessage(@Req() req: AuthenticatedRequest, @Param('id') id: string, @Res() res: Response) {
    try {
      const result = await this.messageCenterService.unarchiveMessage(req.user._id.toString(), id);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in unarchiveMessage:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Delete(':id')
  @UseGuards(AuthGuard)
  @DeleteUserMessageSwagger()
  async deleteUserMessage(@Req() req: AuthenticatedRequest, @Param('id') id: string, @Res() res: Response) {
    try {
      const result = await this.messageCenterService.deleteUserMessage(req.user._id.toString(), id);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in deleteUserMessage:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }
}
