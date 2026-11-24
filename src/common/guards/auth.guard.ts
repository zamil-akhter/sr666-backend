import { Injectable, UnauthorizedException } from '@nestjs/common';
import type { CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import type { Request } from 'express';
import { Types } from 'mongoose';
import type { Model } from 'mongoose';
import { IS_PUBLIC_KEY } from 'src/common/decorators/public.decorator';
import type { RegisterAsEnum, RoleEnum } from 'src/common/helpers/enum';
import { messages } from 'src/common/helpers/messages';
import { UserSession } from 'src/schemas/user-session.schema';
import type { UserSessionDocument } from 'src/schemas/user-session.schema';
import { User } from 'src/schemas/user.schema';
import type { UserDocument } from 'src/schemas/user.schema';

export interface JwtPayload {
  sub: string;
  registerAs: RegisterAsEnum;
  role?: RoleEnum;
  sessionId?: string;
}

export interface AuthenticatedRequest extends Request {
  user: UserDocument;
  sessionId?: string;
}

/**
 * Verifies the Bearer JWT access token, loads the user document from MongoDB,
 * and attaches it to `request.user`. Treats tokens as optional on `@Public()` routes.
 */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @InjectModel(UserSession.name) private readonly userSessionModel: Model<UserSessionDocument>,
    private readonly jwtService: JwtService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [context.getHandler(), context.getClass()]);
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = this.extractBearerToken(request);

    // On public routes, attach the user if a valid token is present without blocking guests.
    if (isPublic) {
      if (token) {
        try {
          const payload = await this.jwtService.verifyAsync<JwtPayload>(token);
          if (payload?.sub) {
            const user = await this.userModel.findById(payload.sub).exec();
            const isSessionValid = await this.isSessionActive(payload.sessionId, payload.sub);
            if (user && isSessionValid) {
              request.user = user;
              request.sessionId = payload.sessionId;
            }
          }
        } catch {
          // Ignore invalid optional tokens on public routes.
        }
      }
      return true;
    }

    if (!token) {
      throw new UnauthorizedException({
        statusCode: 401,
        message: messages.TOKEN_MISSING,
      });
    }

    try {
      const payload = await this.jwtService.verifyAsync<JwtPayload>(token);
      if (!payload?.sub) {
        throw new UnauthorizedException({
          statusCode: 401,
          message: messages.INVALID_OR_EXPIRED_TOKEN,
        });
      }

      const user = await this.userModel.findById(payload.sub).exec();
      if (!user) {
        throw new UnauthorizedException({
          statusCode: 401,
          message: messages.USER_NOT_FOUND,
        });
      }

      const isSessionValid = await this.isSessionActive(payload.sessionId, payload.sub);
      if (!isSessionValid) {
        throw new UnauthorizedException({
          statusCode: 401,
          message: messages.INVALID_OR_EXPIRED_TOKEN,
        });
      }

      request.user = user;
      request.sessionId = payload.sessionId;
      return true;
    } catch (error: unknown) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new UnauthorizedException({
        statusCode: 401,
        message: messages.INVALID_OR_EXPIRED_TOKEN,
      });
    }
  }

  private extractBearerToken(request: Request): string | null {
    const authHeader = request.headers.authorization;
    if (!authHeader) {
      return null;
    }

    const [scheme, token] = authHeader.split(' ');
    if (scheme !== 'Bearer' || !token) {
      return null;
    }

    return token.trim();
  }

  private async isSessionActive(sessionId: string | undefined, userId: string): Promise<boolean> {
    // Allow legacy JWT tokens issued before session tracking was introduced.
    if (!sessionId) {
      return true;
    }

    if (!Types.ObjectId.isValid(sessionId)) {
      return false;
    }

    const activeSession = await this.userSessionModel
      .exists({
        _id: new Types.ObjectId(sessionId),
        userId: new Types.ObjectId(userId),
        isActive: true,
        revokedAt: { $exists: false },
        expiresAt: { $gt: new Date() },
      })
      .exec();

    return Boolean(activeSession);
  }
}
