import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsDateString, IsEmail, IsEnum, IsOptional, IsString, Matches, MaxLength, MinLength, ValidateNested } from 'class-validator';
import { DisplayNamePreferenceEnum, ThemePreferenceEnum } from 'src/common/helpers/enum';

const trimValue = ({ value }: { value: unknown }): unknown => (typeof value === 'string' ? value.trim() : value);

const trimAndLowercase = ({ value }: { value: unknown }): unknown => (typeof value === 'string' ? value.trim().toLowerCase() : value);

/**
 * Validated social account handles linked to the user profile.
 */
export class UpdateSocialAccountsDto {
  @ApiPropertyOptional({ example: '+923001234567' })
  @Transform(trimValue)
  @IsOptional()
  @IsString()
  @MaxLength(100, { message: 'whatsapp must not exceed 100 characters.' })
  whatsapp?: string;

  @ApiPropertyOptional({ example: 'zamil.fb' })
  @Transform(trimValue)
  @IsOptional()
  @IsString()
  @MaxLength(100, { message: 'facebook must not exceed 100 characters.' })
  facebook?: string;

  @ApiPropertyOptional({ example: '@zamilakhter' })
  @Transform(trimValue)
  @IsOptional()
  @IsString()
  @MaxLength(100, { message: 'telegram must not exceed 100 characters.' })
  telegram?: string;

  @ApiPropertyOptional({ example: 'zamilakhter.ai' })
  @Transform(trimValue)
  @IsOptional()
  @IsString()
  @MaxLength(100, { message: 'instagram must not exceed 100 characters.' })
  instagram?: string;
}

/**
 * Validated 24-hour HH:mm schedule range for automatic dark mode.
 */
export class UpdateThemeScheduleDto {
  @ApiPropertyOptional({ example: '22:00' })
  @Transform(trimValue)
  @IsOptional()
  @IsString()
  @Matches(/^([01]\d|2[0-3]):([0-5]\d)$/, {
    message: 'themeSchedule.start must be in HH:mm 24-hour format.',
  })
  start?: string;

  @ApiPropertyOptional({ example: '06:00' })
  @Transform(trimValue)
  @IsOptional()
  @IsString()
  @Matches(/^([01]\d|2[0-3]):([0-5]\d)$/, {
    message: 'themeSchedule.end must be in HH:mm 24-hour format.',
  })
  end?: string;
}

/**
 * Validated request payload for updating the authenticated user's profile.
 */
export class UpdateMeDto {
  @ApiPropertyOptional({
    example: 'Zamil',
    description: 'Display nickname for the user profile.',
  })
  @Transform(trimValue)
  @IsOptional()
  @IsString()
  @MinLength(2, { message: 'nickName must be at least 2 characters long.' })
  @MaxLength(50, { message: 'nickName must not exceed 50 characters.' })
  nickName?: string;

  @ApiPropertyOptional({
    example: 'user@sr666.app',
    description: 'Unique email address for the user account.',
  })
  @Transform(trimAndLowercase)
  @IsOptional()
  @IsEmail({}, { message: 'Please provide a valid email address.' })
  @MaxLength(254)
  email?: string;

  @ApiPropertyOptional({
    example: '2000-05-15',
    description: 'Date of birth in ISO format (YYYY-MM-DD). Must be 18+ and cannot be changed once set.',
  })
  @Transform(trimValue)
  @IsOptional()
  @IsDateString({}, { message: 'dateOfBirth must be a valid date (YYYY-MM-DD).' })
  dateOfBirth?: string;

  @ApiPropertyOptional({
    example: 'https://example.com/avatar.png',
    description: 'URL or path of the profile picture.',
  })
  @Transform(trimValue)
  @IsOptional()
  @IsString()
  @MaxLength(500, { message: 'profilePic must not exceed 500 characters.' })
  profilePic?: string;

  @ApiPropertyOptional({
    enum: DisplayNamePreferenceEnum,
    example: DisplayNamePreferenceEnum.NICKNAME,
    description: 'Controls which field is shown as the user display name.',
  })
  @IsOptional()
  @IsEnum(DisplayNamePreferenceEnum, {
    message: 'displayNamePreference must be NICKNAME, ID, PHONE, or ACCOUNT_ID.',
  })
  displayNamePreference?: DisplayNamePreferenceEnum;

  @ApiPropertyOptional({
    enum: ThemePreferenceEnum,
    example: ThemePreferenceEnum.DARK,
    description: 'User theme preference (LIGHT, DARK, SYSTEM, or SCHEDULED).',
  })
  @IsOptional()
  @IsEnum(ThemePreferenceEnum, {
    message: 'themePreference must be LIGHT, DARK, SYSTEM, or SCHEDULED.',
  })
  themePreference?: ThemePreferenceEnum;

  @ApiPropertyOptional({
    type: UpdateThemeScheduleDto,
    description: 'Start and end times (HH:mm) used when themePreference is SCHEDULED.',
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => UpdateThemeScheduleDto)
  themeSchedule?: UpdateThemeScheduleDto;

  @ApiPropertyOptional({
    type: UpdateSocialAccountsDto,
    description: 'Optional social account handles to merge into the user profile.',
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => UpdateSocialAccountsDto)
  socialAccounts?: UpdateSocialAccountsDto;
}
