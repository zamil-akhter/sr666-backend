import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

/**
 * Payload for updating the authenticated user's login password.
 */
export class ChangePasswordDto {
  @ApiPropertyOptional({
    example: 'OldPass@123',
    description: 'Current login password (required when the account already has a password set).',
  })
  @IsOptional()
  @IsString()
  @MaxLength(100, { message: 'currentPassword must not exceed 100 characters.' })
  currentPassword?: string;

  @ApiProperty({
    example: 'NewPass@123',
    description: 'New login password (6 to 100 characters).',
  })
  @IsString()
  @MinLength(6, { message: 'newPassword must be at least 6 characters long.' })
  @MaxLength(100, { message: 'newPassword must not exceed 100 characters.' })
  newPassword!: string;

  @ApiProperty({
    example: 'NewPass@123',
    description: 'Confirmation matching newPassword.',
  })
  @IsString()
  @MinLength(6, { message: 'confirmPassword must be at least 6 characters long.' })
  @MaxLength(100, { message: 'confirmPassword must not exceed 100 characters.' })
  confirmPassword!: string;
}
