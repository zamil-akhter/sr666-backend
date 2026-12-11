import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsEnum, IsInt, IsMongoId, IsNumber, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { FeedbackStatusEnum, FeedbackTypeEnum } from 'src/common/helpers/enum';

const trimValue = ({ value }: { value: unknown }): unknown => (typeof value === 'string' ? value.trim() : value);

/**
 * Validated cursor pagination and filter parameters for listing feedbacks in admin.
 */
export class GetAdminFeedbacksQueryDto {
  @ApiPropertyOptional({ example: '676f1c2e9a4b8f1d2c3e4f5a' })
  @Transform(trimValue)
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
  @IsEnum(FeedbackStatusEnum, { message: 'Invalid feedback status' })
  status?: FeedbackStatusEnum;

  @ApiPropertyOptional({ enum: FeedbackTypeEnum })
  @IsOptional()
  @IsEnum(FeedbackTypeEnum, { message: 'Invalid feedback type' })
  type?: FeedbackTypeEnum;

  @ApiPropertyOptional({ example: 'dark mode' })
  @Transform(trimValue)
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;
}

/**
 * Payload used by administrators to review a feedback submission and assign a reward.
 */
export class ReviewFeedbackDto {
  @ApiProperty({ enum: FeedbackStatusEnum, example: FeedbackStatusEnum.ADOPTED })
  @IsEnum(FeedbackStatusEnum, { message: 'Invalid feedback status' })
  status!: FeedbackStatusEnum;

  @ApiPropertyOptional({ example: 500, minimum: 0 })
  @Type(() => Number)
  @IsOptional()
  @IsNumber()
  @Min(0, { message: 'rewardAmount must be 0 or greater' })
  @Max(1000000, { message: 'rewardAmount is too large' })
  rewardAmount?: number;

  @ApiPropertyOptional({ example: 'Great suggestion — shipped in v1.5.', maxLength: 500 })
  @Transform(trimValue)
  @IsOptional()
  @IsString()
  @MaxLength(500)
  adminNote?: string;
}
