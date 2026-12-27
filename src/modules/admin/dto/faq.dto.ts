import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { ArrayMinSize, IsArray, IsBoolean, IsEnum, IsInt, IsMongoId, IsNotEmpty, IsOptional, IsString, MaxLength, Min } from 'class-validator';
import { FaqCategoryEnum } from 'src/common/helpers/enum';

function parseOptionalBoolean(value: unknown): boolean | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  if (typeof value === 'boolean') return value;
  if (value === 'true') return true;
  if (value === 'false') return false;
  return undefined;
}

export class GetAdminFaqsQueryDto {
  @ApiPropertyOptional({ enum: FaqCategoryEnum })
  @IsOptional()
  @IsEnum(FaqCategoryEnum)
  category?: FaqCategoryEnum;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => parseOptionalBoolean(value))
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ description: 'Search by question or answer' })
  @IsOptional()
  @IsString()
  @MaxLength(160)
  search?: string;
}

export class CreateFaqDto {
  @ApiProperty({ enum: FaqCategoryEnum, example: FaqCategoryEnum.RELOAD })
  @IsEnum(FaqCategoryEnum)
  category!: FaqCategoryEnum;

  @ApiProperty({ example: 'How long does a JazzCash deposit take?' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(240)
  question!: string;

  @ApiProperty({ example: 'Most deposits reflect within 2-5 minutes after gateway confirmation.' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  answer!: string;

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

export class UpdateFaqDto {
  @ApiPropertyOptional({ enum: FaqCategoryEnum })
  @IsOptional()
  @IsEnum(FaqCategoryEnum)
  category?: FaqCategoryEnum;

  @ApiPropertyOptional({ example: 'How long does a deposit take?' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(240)
  question?: string;

  @ApiPropertyOptional({ example: 'Deposits are typically credited in 2-5 minutes.' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  answer?: string;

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

export class ToggleFaqStatusDto {
  @ApiProperty({ example: true })
  @IsBoolean()
  isActive!: boolean;
}

export class ReorderFaqsDto {
  @ApiProperty({ enum: FaqCategoryEnum, description: 'Category whose FAQs are being reordered' })
  @IsEnum(FaqCategoryEnum)
  category!: FaqCategoryEnum;

  @ApiProperty({ type: [String], description: 'FAQ IDs in desired display order' })
  @IsArray()
  @ArrayMinSize(1)
  @IsMongoId({ each: true })
  orderedIds!: string[];
}
