import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { Equals, IsBoolean, IsEmail, IsEnum, IsOptional, IsString, Matches, MaxLength, MinLength, ValidateIf } from 'class-validator';
import { RegisterAsEnum } from 'src/common/helpers/enum';

const trimValue = ({ value }: { value: unknown }): unknown => (typeof value === 'string' ? value.trim() : value);

const trimAndLowercase = ({ value }: { value: unknown }): unknown => (typeof value === 'string' ? value.trim().toLowerCase() : value);

/**
 * Validated request payload for user registration.
 */
export class RegisterDto {
  @ApiProperty({
    enum: RegisterAsEnum,
    example: RegisterAsEnum.PHONE,
    description: 'Choose whether to register with a phone number or an account identifier.',
  })
  @IsEnum(RegisterAsEnum, {
    message: 'registerAs must be either "PHONE" or "ACCOUNT".',
  })
  registerAs!: RegisterAsEnum;

  @ApiPropertyOptional({
    example: '+90',
    description: 'Required when registerAs is "phone". Must start with "+" followed by 1 to 4 digits.',
  })
  @Transform(trimValue)
  @ValidateIf((dto: RegisterDto) => dto.registerAs === RegisterAsEnum.PHONE)
  @IsString()
  @Matches(/^\+\d{1,4}$/, {
    message: 'countryCode must start with "+" followed by 1 to 4 digits (e.g. +90).',
  })
  countryCode?: string;

  @ApiPropertyOptional({
    example: '9876543210',
    description: 'Required when registerAs is "phone". Digits only (7 to 15 digits).',
  })
  @Transform(trimValue)
  @ValidateIf((dto: RegisterDto) => dto.registerAs === RegisterAsEnum.PHONE)
  @IsString()
  @Matches(/^\d{7,15}$/, {
    message: 'phoneNumber must contain 7 to 15 digits only.',
  })
  phoneNumber?: string;

  @ApiPropertyOptional({
    example: 'demo123',
    description: 'Required when registerAs is "ACCOUNT". Must not contain "@".',
  })
  @Transform(trimValue)
  @ValidateIf((dto: RegisterDto) => dto.registerAs === RegisterAsEnum.ACCOUNT)
  @IsString()
  @MinLength(3, {
    message: 'accountId must be at least 3 characters long.',
  })
  @MaxLength(50, { message: 'accountId must not exceed 50 characters.' })
  @Matches(/^[^@]+$/, {
    message: 'accountId cannot contain "@". Please use an account ID instead of an email.',
  })
  accountId?: string;

  @ApiPropertyOptional({
    example: 'StrongPass@123',
    description: 'Required when registerAs is "account". Optional when registerAs is "phone" if verificationCode is provided.',
  })
  @ValidateIf((dto: RegisterDto) => dto.registerAs === RegisterAsEnum.ACCOUNT || dto.password !== undefined)
  @IsString()
  @MinLength(6, { message: 'password must be at least 6 characters long.' })
  @MaxLength(100, { message: 'password must not exceed 100 characters.' })
  password?: string;

  @ApiPropertyOptional({
    example: '123456',
    description: 'Optional verification code when registerAs is "phone" (used instead of or alongside password). Not allowed for account registration.',
  })
  @Transform(trimValue)
  @IsOptional()
  @IsString()
  @Matches(/^\d{4,8}$/, {
    message: 'verificationCode must be 4 to 8 digits.',
  })
  verificationCode?: string;

  @ApiPropertyOptional({
    example: 'user@sr666.app',
    description: 'Optional email address for the account.',
  })
  @Transform(trimAndLowercase)
  @IsOptional()
  @IsEmail({}, { message: 'Please provide a valid email address.' })
  @MaxLength(254)
  email?: string;

  @ApiProperty({
    example: true,
    description: 'Must be true to confirm agreement to the terms and conditions.',
  })
  @IsBoolean({ message: 'agreedToTerms must be a boolean.' })
  @Equals(true, {
    message: 'You must agree to the terms and conditions to register.',
  })
  agreedToTerms!: boolean;
}
