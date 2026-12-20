import { Controller, Get, Res } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { messages } from 'src/common/helpers/messages';
import { ResponseHandler } from 'src/common/helpers/response-handler';
import { FindUsService } from './find-us.service';

/**
 * Public controller exposing active official domains and backup mirror URLs.
 */
@ApiTags('Find Us')
@Controller('find-us')
export class FindUsController {
  constructor(
    private readonly findUsService: FindUsService,
    private readonly responseHandler: ResponseHandler,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'Get active Find Us domains and mirror URLs',
    description: 'Public endpoint returning active official website domains and mirror URLs sorted by sortOrder.',
  })
  @ApiOkResponse({ description: messages.FIND_US_LINKS_FETCHED_SUCCESSFULLY })
  async getActiveLinks(@Res() res: Response) {
    try {
      const result = await this.findUsService.getActiveLinks();
      return this.responseHandler.successResponseWithData(res, result.message, result.data);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in getActiveLinks:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }
}
