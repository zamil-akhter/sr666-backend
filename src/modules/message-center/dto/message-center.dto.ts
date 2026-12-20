import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { MessageCenterTypeEnum } from 'src/common/helpers/enum';

export class GetMessagesQueryDto {
  @ApiPropertyOptional({ description: 'Cursor from previous page nextCursor' })
  @IsOptional()
  @IsString()
  cursor?: string;

  @ApiPropertyOptional({ default: 20, minimum: 1, maximum: 100 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;

  @ApiPropertyOptional({ enum: MessageCenterTypeEnum })
  @IsOptional()
  @IsEnum(MessageCenterTypeEnum)
  type?: MessageCenterTypeEnum;

  @ApiPropertyOptional({ description: 'Search by title or body' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  search?: string;
}

export class MarkAllMessagesReadDto {
  @ApiPropertyOptional({ enum: MessageCenterTypeEnum, description: 'Optionally limit mark-all-read to a single message type' })
  @IsOptional()
  @IsEnum(MessageCenterTypeEnum)
  type?: MessageCenterTypeEnum;
}
