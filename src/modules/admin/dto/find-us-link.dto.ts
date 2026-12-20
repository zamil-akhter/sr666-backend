import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { ArrayMinSize, IsArray, IsBoolean, IsEnum, IsInt, IsMongoId, IsNotEmpty, IsOptional, IsString, MaxLength, Min } from 'class-validator';
import { FindUsLinkTypeEnum } from 'src/common/helpers/enum';

function parseOptionalBoolean(value: unknown): boolean | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  if (typeof value === 'boolean') return value;
  if (value === 'true') return true;
  if (value === 'false') return false;
  return undefined;
}

export class GetAdminFindUsLinksQueryDto {
  @ApiPropertyOptional({ enum: FindUsLinkTypeEnum })
  @IsOptional()
  @IsEnum(FindUsLinkTypeEnum)
  type?: FindUsLinkTypeEnum;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => parseOptionalBoolean(value))
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ description: 'Search by label or URL' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  search?: string;
}

export class CreateFindUsLinkDto {
  @ApiProperty({ enum: FindUsLinkTypeEnum, example: FindUsLinkTypeEnum.MIRROR })
  @IsEnum(FindUsLinkTypeEnum)
  type!: FindUsLinkTypeEnum;

  @ApiPropertyOptional({ example: 'Home URL1' })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  label?: string;

  @ApiProperty({ example: 'www.sr666a.com' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(240)
  url!: string;

  @ApiPropertyOptional({ default: 0, minimum: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  sortOrder?: number;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateFindUsLinkDto {
  @ApiPropertyOptional({ enum: FindUsLinkTypeEnum })
  @IsOptional()
  @IsEnum(FindUsLinkTypeEnum)
  type?: FindUsLinkTypeEnum;

  @ApiPropertyOptional({ example: 'Home URL1' })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  label?: string;

  @ApiPropertyOptional({ example: 'www.sr666a.com' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(240)
  url?: string;

  @ApiPropertyOptional({ minimum: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  sortOrder?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class ReorderFindUsLinksDto {
  @ApiProperty({ enum: FindUsLinkTypeEnum, example: FindUsLinkTypeEnum.MIRROR })
  @IsEnum(FindUsLinkTypeEnum)
  type!: FindUsLinkTypeEnum;

  @ApiProperty({ type: [String], description: 'Link IDs in their desired display order' })
  @IsArray()
  @ArrayMinSize(1)
  @IsMongoId({ each: true })
  orderedIds!: string[];
}
