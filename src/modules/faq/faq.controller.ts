import { Controller, Get, Param, Query, Res } from '@nestjs/common';
import { ApiBadRequestResponse, ApiOkResponse, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { FaqCategoryEnum } from 'src/common/helpers/enum';
import { messages } from 'src/common/helpers/messages';
import { ResponseHandler } from 'src/common/helpers/response-handler';
import { FaqService } from './faq.service';

/**
 * Public controller exposing active Help Center FAQs added via the admin portal.
 */
@ApiTags('FAQs')
@Controller('faqs')
export class FaqController {
  constructor(
    private readonly faqService: FaqService,
    private readonly responseHandler: ResponseHandler,
  ) {}

  @Get()
  @ApiOperation({ summary: 'List active Help Center FAQs' })
  @ApiQuery({ name: 'category', enum: FaqCategoryEnum, required: false })
  @ApiOkResponse({ description: messages.FAQS_FETCHED_SUCCESSFULLY })
  async listActiveFaqs(@Query('category') category: FaqCategoryEnum | undefined, @Res() res: Response) {
    try {
      const validCategory = category && Object.values(FaqCategoryEnum).includes(category) ? category : undefined;
      const result = await this.faqService.listActiveFaqs(validCategory);
      return this.responseHandler.successResponseWithData(res, result.message, result.data);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in listActiveFaqs:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get active Help Center FAQ details' })
  @ApiOkResponse({ description: messages.FAQ_FETCHED_SUCCESSFULLY })
  @ApiBadRequestResponse({ description: messages.FAQ_NOT_FOUND })
  async getActiveFaqById(@Param('id') id: string, @Res() res: Response) {
    try {
      const result = await this.faqService.getActiveFaqById(id);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in getActiveFaqById:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }
}
