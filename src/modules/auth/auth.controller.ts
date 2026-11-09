import { Body, Controller, HttpCode, HttpStatus, Post, Res } from '@nestjs/common';
import { ApiBadRequestResponse, ApiConflictResponse, ApiCreatedResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { messages } from 'src/common/helpers/messages';
import { ResponseHandler } from 'src/common/helpers/response-handler';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';

/**
 * Authentication controller exposing user registration.
 */
@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly responseHandler: ResponseHandler,
  ) {}

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Register a new user',
    description: 'Registers a user using either a phone number (with password or verification code) or an account identifier (with password), hashes the password with bcrypt, and returns a signed JWT access token.',
  })
  @ApiCreatedResponse({
    description: 'User registered successfully and JWT token issued.',
  })
  @ApiBadRequestResponse({
    description: 'Validation failed or required mode-specific fields are missing.',
  })
  @ApiConflictResponse({
    description: 'Phone number, account number, or email is already registered.',
  })
  async register(@Body() dto: RegisterDto, @Res() res: Response) {
    try {
      const result = await this.authService.register(dto);
      if (result.success) {
        return this.responseHandler.successResponseWithData(res, result.message, result.data);
      }
      return this.responseHandler.errorResponse(res, result.message);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : messages.INTERNAL_SERVER_ERROR;
      console.error('Error in register:', error);
      return this.responseHandler.catchErrorResponse(res, errorMessage);
    }
  }
}
