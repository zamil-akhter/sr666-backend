import { ApiProperty } from '@nestjs/swagger';
import { IsMongoId, IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class SaveUserSecurityQuestionDto {
  @ApiProperty({ description: 'ID of an active security question' })
  @IsMongoId()
  questionId!: string;

  @ApiProperty({ example: 'Delhi Public School' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  answer!: string;

  @ApiProperty({ example: 'Delhi Public School' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  confirmAnswer!: string;
}
