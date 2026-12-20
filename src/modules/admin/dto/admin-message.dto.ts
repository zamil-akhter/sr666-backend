import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsDateString, IsEnum, IsInt, IsNotEmpty, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { MessageCenterTypeEnum } from 'src/common/helpers/enum';

function parseOptionalBoolean(value: unknown): boolean | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  if (typeof value === 'boolean') return value;
  if (value === 'true') return true;
  if (value === 'false') return false;
  return undefined;
}

export class GetAdminMessagesQueryDto {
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

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => parseOptionalBoolean(value))
  @IsBoolean()
  isPinned?: boolean;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => parseOptionalBoolean(value))
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ description: 'Search by title or body' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  search?: string;
}

export class CreateAdminMessageDto {
  @ApiProperty({ enum: MessageCenterTypeEnum, example: MessageCenterTypeEnum.NOTICE })
  @IsEnum(MessageCenterTypeEnum)
  type!: MessageCenterTypeEnum;

  @ApiProperty({ example: 'Scheduled Maintenance Notice' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(160)
  title!: string;

  @ApiProperty({ example: 'Services will be briefly unavailable between 02:00 and 02:30 UTC.' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(4000)
  body!: string;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  isPinned?: boolean;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ description: 'ISO timestamp when message becomes visible' })
  @IsOptional()
  @IsDateString()
  startsAt?: string;

  @ApiPropertyOptional({ description: 'ISO timestamp when message stops being visible' })
  @IsOptional()
  @IsDateString()
  endsAt?: string;
}

export class UpdateAdminMessageDto {
  @ApiPropertyOptional({ enum: MessageCenterTypeEnum })
  @IsOptional()
  @IsEnum(MessageCenterTypeEnum)
  type?: MessageCenterTypeEnum;

  @ApiPropertyOptional({ example: 'Updated Maintenance Notice' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(160)
  title?: string;

  @ApiPropertyOptional({ example: 'Updated announcement body.' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(4000)
  body?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isPinned?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ nullable: true, description: 'ISO start timestamp or null to clear' })
  @IsOptional()
  @IsDateString()
  startsAt?: string | null;

  @ApiPropertyOptional({ nullable: true, description: 'ISO end timestamp or null to clear' })
  @IsOptional()
  @IsDateString()
  endsAt?: string | null;
}

export class ToggleMessagePinDto {
  @ApiProperty({ example: true })
  @IsBoolean()
  isPinned!: boolean;
}

export class ToggleMessageStatusDto {
  @ApiProperty({ example: true })
  @IsBoolean()
  isActive!: boolean;
}
