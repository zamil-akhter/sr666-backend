import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { ArrayMinSize, IsArray, IsBoolean, IsEnum, IsInt, IsMongoId, IsNotEmpty, IsOptional, IsString, MaxLength, Min } from 'class-validator';
import { SupportPlatformEnum } from 'src/common/helpers/enum';

function parseOptionalBoolean(value: unknown): boolean | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  if (typeof value === 'boolean') return value;
  if (value === 'true') return true;
  if (value === 'false') return false;
  return undefined;
}

export class GetAdminSupportChannelsQueryDto {
  @ApiPropertyOptional({ enum: SupportPlatformEnum })
  @IsOptional()
  @IsEnum(SupportPlatformEnum)
  platform?: SupportPlatformEnum;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => parseOptionalBoolean(value))
  @IsBoolean()
  isOnline?: boolean;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => parseOptionalBoolean(value))
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ description: 'Search by nickname, handle, or URL' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  search?: string;
}

export class CreateSupportChannelDto {
  @ApiProperty({ enum: SupportPlatformEnum, example: SupportPlatformEnum.WHATSAPP })
  @IsEnum(SupportPlatformEnum)
  platform!: SupportPlatformEnum;

  @ApiProperty({ example: 'SR666 | Official Channel' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nickname!: string;

  @ApiProperty({ example: '+92-3001234567' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  handle!: string;

  @ApiProperty({ example: 'https://whatsapp.com/channel/example' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(300)
  url!: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isOnline?: boolean;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ default: 0, minimum: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  sortOrder?: number;
}

export class UpdateSupportChannelDto {
  @ApiPropertyOptional({ enum: SupportPlatformEnum })
  @IsOptional()
  @IsEnum(SupportPlatformEnum)
  platform?: SupportPlatformEnum;

  @ApiPropertyOptional({ example: 'SR666 | Official' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nickname?: string;

  @ApiPropertyOptional({ example: '@sr666_official' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  handle?: string;

  @ApiPropertyOptional({ example: 'https://t.me/sr666_official' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(300)
  url?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isOnline?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ minimum: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  sortOrder?: number;
}

export class ToggleSupportOnlineDto {
  @ApiProperty({ example: true })
  @IsBoolean()
  isOnline!: boolean;
}

export class ToggleSupportStatusDto {
  @ApiProperty({ example: true })
  @IsBoolean()
  isActive!: boolean;
}

export class ReorderSupportChannelsDto {
  @ApiProperty({ type: [String], description: 'Support channel IDs in desired display order' })
  @IsArray()
  @ArrayMinSize(1)
  @IsMongoId({ each: true })
  orderedIds!: string[];
}
