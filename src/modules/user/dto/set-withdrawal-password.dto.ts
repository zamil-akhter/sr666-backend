import { ApiProperty } from '@nestjs/swagger';
import { IsString, Matches } from 'class-validator';

/**
 * Payload for setting or updating a user's 6-digit withdrawal PIN.
 */
export class SetWithdrawalPasswordDto {
  @ApiProperty({ example: '123456', description: '6-digit numeric withdrawal password' })
  @IsString()
  @Matches(/^\d{6}$/, { message: 'Withdrawal password must be exactly 6 digits' })
  withdrawalPassword!: string;

  @ApiProperty({ example: '123456', description: 'Confirmation matching withdrawalPassword' })
  @IsString()
  @Matches(/^\d{6}$/, { message: 'Confirm withdrawal password must be exactly 6 digits' })
  confirmWithdrawalPassword!: string;
}
