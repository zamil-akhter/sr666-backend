import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ArrayMaxSize, IsArray, IsEnum, IsInt, IsMongoId, IsNotEmpty, IsNumber, IsOptional, IsString, Max, MaxLength, Min, ValidateNested } from 'class-validator';
import { FeedbackAttachmentKindEnum, FeedbackStatusEnum, FeedbackTypeEnum } from 'src/common/helpers/enum';

/**
 * Validated metadata describing an uploaded feedback attachment.
 */
export class FeedbackAttachmentDto {
  @ApiProperty({ example: '/uploads/feedback/1765260000000-abc123.png' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  url!: string;

  @ApiProperty({ enum: FeedbackAttachmentKindEnum, example: FeedbackAttachmentKindEnum.IMAGE })
  @IsEnum(FeedbackAttachmentKindEnum)
  kind!: FeedbackAttachmentKindEnum;

  @ApiProperty({ example: 'screenshot.png' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  name!: string;

  @ApiProperty({ example: 245000 })
  @IsNumber()
  @Min(0)
  @Max(20 * 1024 * 1024)
  sizeBytes!: number;
}

/**
 * Payload for submitting a new reward feedback entry.
 */
export class CreateFeedbackDto {
  @ApiProperty({ enum: FeedbackTypeEnum, example: FeedbackTypeEnum.FEATURE_SUGGESTION })
  @IsEnum(FeedbackTypeEnum, { message: 'Invalid feedback type' })
  type!: FeedbackTypeEnum;

  @ApiProperty({ example: 'Please add dark mode scheduling in profile settings.', maxLength: 1000 })
  @IsString()
  @IsNotEmpty({ message: 'Feedback content is required' })
  @MaxLength(1000, { message: 'Feedback content must not exceed 1000 characters' })
  content!: string;

  @ApiPropertyOptional({ type: [FeedbackAttachmentDto], maxItems: 5 })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(5, { message: 'Maximum 5 attachments are allowed' })
  @ValidateNested({ each: true })
  @Type(() => FeedbackAttachmentDto)
  attachments?: FeedbackAttachmentDto[];
}

/**
 * Cursor pagination query parameters for listing the current user's feedbacks.
 */
export class GetMyFeedbacksQueryDto {
  @ApiPropertyOptional({ example: '676f1c2e9a4b8f1d2c3e4f5a' })
  @IsOptional()
  @IsMongoId({ message: 'cursor must be a valid MongoDB ObjectId' })
  cursor?: string;

  @ApiPropertyOptional({ example: 20, default: 20, minimum: 1, maximum: 100 })
  @Type(() => Number)
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 20;

  @ApiPropertyOptional({ enum: FeedbackStatusEnum })
  @IsOptional()
  @IsEnum(FeedbackStatusEnum, { message: 'Invalid feedback status filter' })
  status?: FeedbackStatusEnum;
}
