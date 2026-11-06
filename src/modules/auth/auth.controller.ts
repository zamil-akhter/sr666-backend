import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import type { RegisterResponse } from './auth.service';
import { RegisterDto } from './dto/register.dto';

/**
 * Authentication controller exposing user registration.
 */
@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Register a new user',
    description:
      'Registers a user using either a phone number (with password or verification code) or an account identifier (with password), hashes the password with bcrypt, and returns a signed JWT access token.',
  })
  @ApiCreatedResponse({
    description: 'User registered successfully and JWT token issued.',
  })
  @ApiBadRequestResponse({
    description:
      'Validation failed or required mode-specific fields are missing.',
  })
  @ApiConflictResponse({
    description:
      'Phone number, account number, or email is already registered.',
  })
  register(@Body() dto: RegisterDto): Promise<RegisterResponse> {
    return this.authService.register(dto);
  }
}
