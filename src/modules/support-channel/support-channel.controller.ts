import { Controller, Get, Param, Query, Res } from '@nestjs/common';
import { ApiBadRequestResponse, ApiOkResponse, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { SupportPlatformEnum } from 'src/common/helpers/enum';
import { messages } from 'src/common/helpers/messages';
import { ResponseHandler } from 'src/common/helpers/response-handler';
import { SupportChannelService } from './support-channel.service';

/**
 * Public controller exposing active official support channels for the user app.
 */
@ApiTags('Support Channels')
@Controller('support-channels')
export class SupportChannelController {
  constructor(
    private readonly supportChannelService: SupportChannelService,
    private readonly responseHandler: ResponseHandler,
  ) {}

  @Get()
  @ApiOperation({ summary: 'List active official support channels' })
  @ApiQuery({ name: 'platform', enum: SupportPlatformEnum, required: false })
  @ApiOkResponse({ description: messages.SUPPORT_CHANNELS_FETCHED_SUCCESSFULLY })
  async listActiveChannels(@Query('platform') platform: SupportPlatformEnum | undefined, @Res() res: Response) {
    try {
      const validPlatform = platform && Object.values(SupportPlatformEnum).includes(platform) ? platform : undefined;
      const result = await this.supportChannelService.listActiveChannels(validPlatform);
      return this.responseHandler.successResponseWithData(res, result.message, result.data);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in listActiveChannels:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get active official support channel details' })
  @ApiOkResponse({ description: messages.SUPPORT_CHANNEL_FETCHED_SUCCESSFULLY })
  @ApiBadRequestResponse({ description: messages.SUPPORT_CHANNEL_NOT_FOUND })
  async getActiveChannelById(@Param('id') id: string, @Res() res: Response) {
    try {
      const result = await this.supportChannelService.getActiveChannelById(id);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in getActiveChannelById:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }
}
