import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsEnum, IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { MessageCenterTypeEnum } from 'src/common/helpers/enum';

function parseOptionalBoolean(value: unknown): boolean | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  if (typeof value === 'boolean') return value;
  if (value === 'true') return true;
  if (value === 'false') return false;
  return undefined;
}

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

  @ApiPropertyOptional({ type: Boolean, description: 'Pass true to list archived messages only' })
  @IsOptional()
  @Transform(({ value }) => parseOptionalBoolean(value))
  @IsBoolean()
  archived?: boolean;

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
