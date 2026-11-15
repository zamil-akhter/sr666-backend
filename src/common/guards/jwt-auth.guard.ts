import { Injectable, UnauthorizedException } from '@nestjs/common';
import type { CanActivate, ExecutionContext } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import type { RegisterAsEnum } from '../helpers/enum';
import { messages } from '../helpers/messages';

export interface JwtPayload {
  sub: string;
  registerAs: RegisterAsEnum;
}

export interface AuthenticatedRequest extends Request {
  user: JwtPayload;
}

/**
 * Verifies the Bearer JWT access token and attaches the decoded payload to `request.user`.
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = this.extractBearerToken(request);

    if (!token) {
      throw new UnauthorizedException({
        statusCode: 401,
        message: messages.UNAUTHORIZED,
      });
    }

    try {
      const payload = await this.jwtService.verifyAsync<JwtPayload>(token);
      if (!payload?.sub) {
        throw new UnauthorizedException({
          statusCode: 401,
          message: messages.UNAUTHORIZED,
        });
      }
      request.user = payload;
      return true;
    } catch {
      throw new UnauthorizedException({
        statusCode: 401,
        message: messages.UNAUTHORIZED,
      });
    }
  }

  private extractBearerToken(request: Request): string | null {
    const authHeader = request.headers.authorization;
    if (!authHeader) return null;

    const [scheme, token] = authHeader.split(' ');
    if (scheme !== 'Bearer' || !token) return null;

    return token.trim();
  }
}
