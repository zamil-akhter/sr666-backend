import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';

export type AnalyticsRange = '7d' | '30d' | '90d';

const trimValue = ({ value }: { value: unknown }): unknown => (typeof value === 'string' ? value.trim() : value);

/**
 * Validated range filter query parameters for user analytics endpoints.
 */
export class UserAnalyticsRangeDto {
  @ApiPropertyOptional({ enum: ['7d', '30d', '90d'], default: '7d' })
  @IsOptional()
  @IsIn(['7d', '30d', '90d'], { message: 'range must be one of "7d", "30d", or "90d"' })
  range?: AnalyticsRange = '7d';
}

/**
 * Validated query parameters for geographic user distribution analytics.
 */
export class UserAnalyticsGeographyDto {
  @ApiPropertyOptional({ example: 'PK', default: 'ALL', description: 'ISO country code filter or ALL' })
  @Transform(trimValue)
  @IsOptional()
  @IsString()
  @MaxLength(16)
  country?: string = 'ALL';
}
