import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsEnum, IsInt, IsMongoId, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { RegisterAsEnum, RoleEnum } from 'src/common/helpers/enum';

const trimValue = ({ value }: { value: unknown }): unknown => (typeof value === 'string' ? value.trim() : value);

/**
 * Validated query parameters for cursor-based pagination and filtering of users.
 */
export class GetUsersQueryDto {
  @ApiPropertyOptional({
    example: '676f1c2e9a4b8f1d2c3e4f5a',
    description: 'MongoDB ObjectId cursor returned as nextCursor from the previous page.',
  })
  @Transform(trimValue)
  @IsOptional()
  @IsMongoId({ message: 'cursor must be a valid MongoDB ObjectId.' })
  cursor?: string;

  @ApiPropertyOptional({
    example: 20,
    default: 20,
    minimum: 1,
    maximum: 100,
    description: 'Maximum number of users to return per page.',
  })
  @Type(() => Number)
  @IsOptional()
  @IsInt({ message: 'limit must be an integer.' })
  @Min(1, { message: 'limit must be at least 1.' })
  @Max(100, { message: 'limit must not exceed 100.' })
  limit?: number = 20;

  @ApiPropertyOptional({
    example: 'demo',
    description: 'Optional case-insensitive search across accountId, phoneNumber, email, and nickName.',
  })
  @Transform(trimValue)
  @IsOptional()
  @IsString()
  @MaxLength(100, { message: 'search must not exceed 100 characters.' })
  search?: string;

  @ApiPropertyOptional({
    enum: RegisterAsEnum,
    description: 'Filter users by registration method.',
  })
  @IsOptional()
  @IsEnum(RegisterAsEnum, {
    message: 'registerAs must be either "PHONE" or "ACCOUNT".',
  })
  registerAs?: RegisterAsEnum;

  @ApiPropertyOptional({
    enum: RoleEnum,
    description: 'Filter users by role.',
  })
  @IsOptional()
  @IsEnum(RoleEnum, {
    message: 'role must be either "USER" or "ADMIN".',
  })
  role?: RoleEnum;
}
