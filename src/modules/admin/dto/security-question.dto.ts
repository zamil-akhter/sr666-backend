import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { ArrayMinSize, IsArray, IsBoolean, IsInt, IsMongoId, IsNotEmpty, IsOptional, IsString, MaxLength, Min } from 'class-validator';

function parseOptionalBoolean(value: unknown): boolean | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  if (typeof value === 'boolean') return value;
  if (value === 'true') return true;
  if (value === 'false') return false;
  return undefined;
}

export class GetAdminSecurityQuestionsQueryDto {
  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => parseOptionalBoolean(value))
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ description: 'Search by question text' })
  @IsOptional()
  @IsString()
  @MaxLength(160)
  search?: string;
}

export class CreateSecurityQuestionDto {
  @ApiProperty({ example: 'What was the name of your first school?' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  question!: string;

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

export class ToggleSecurityQuestionStatusDto {
  @ApiProperty({ example: false })
  @IsBoolean()
  isActive!: boolean;
}

export class ReorderSecurityQuestionsDto {
  @ApiProperty({ type: [String], description: 'Security question IDs in desired display order' })
  @IsArray()
  @ArrayMinSize(1)
  @IsMongoId({ each: true })
  orderedIds!: string[];
}
