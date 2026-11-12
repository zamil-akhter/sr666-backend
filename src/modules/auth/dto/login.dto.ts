import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEnum, IsNotEmpty, IsString, Matches, MaxLength, MinLength, ValidateIf } from 'class-validator';
import { RegisterAsEnum } from 'src/common/helpers/enum';

const trimValue = ({ value }: { value: unknown }): unknown => (typeof value === 'string' ? value.trim() : value);

/**
 * Validated request payload for user login via phone number or account ID.
 */
export class LoginDto {
  @ApiProperty({
    enum: RegisterAsEnum,
    example: RegisterAsEnum.PHONE,
    description: 'Choose whether to log in with a phone number or an account ID.',
  })
  @IsEnum(RegisterAsEnum, {
    message: 'loginAs must be either "PHONE" or "ACCOUNT".',
  })
  loginAs!: RegisterAsEnum;

  @ApiPropertyOptional({
    example: '+90',
    description: 'Required when loginAs is "PHONE". Must start with "+" followed by 1 to 4 digits.',
  })
  @Transform(trimValue)
  @ValidateIf((dto: LoginDto) => dto.loginAs === RegisterAsEnum.PHONE)
  @IsString()
  @Matches(/^\+\d{1,4}$/, {
    message: 'countryCode must start with "+" followed by 1 to 4 digits (e.g. +90).',
  })
  countryCode?: string;

  @ApiPropertyOptional({
    example: '9876543210',
    description: 'Required when loginAs is "PHONE". Digits only (7 to 15 digits).',
  })
  @Transform(trimValue)
  @ValidateIf((dto: LoginDto) => dto.loginAs === RegisterAsEnum.PHONE)
  @IsString()
  @Matches(/^\d{7,15}$/, {
    message: 'phoneNumber must contain 7 to 15 digits only.',
  })
  phoneNumber?: string;

  @ApiPropertyOptional({
    example: 'demo123',
    description: 'Required when loginAs is "ACCOUNT".',
  })
  @Transform(trimValue)
  @ValidateIf((dto: LoginDto) => dto.loginAs === RegisterAsEnum.ACCOUNT)
  @IsString()
  @MinLength(3, {
    message: 'accountId must be at least 3 characters long.',
  })
  @MaxLength(50, { message: 'accountId must not exceed 50 characters.' })
  accountId?: string;

  @ApiProperty({
    example: 'StrongPass@123',
    description: 'Account password.',
  })
  @IsString()
  @IsNotEmpty({ message: 'password is required.' })
  @MaxLength(100, { message: 'password must not exceed 100 characters.' })
  password!: string;
}
