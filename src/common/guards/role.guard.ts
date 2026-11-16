import { ForbiddenException, Injectable } from '@nestjs/common';
import type { CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from 'src/common/decorators/role.decorator';
import type { RoleEnum } from 'src/common/helpers/enum';
import { messages } from 'src/common/helpers/messages';
import type { AuthenticatedRequest } from './auth.guard';

/**
 * Checks whether the authenticated user's role matches the route's `@Roles(...)` metadata.
 */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<RoleEnum[]>(ROLES_KEY, [context.getHandler(), context.getClass()]);

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const userRole = request.user?.role;
    const isAuthorizedUser = requiredRoles.some((role) => role === userRole);

    if (!isAuthorizedUser) {
      throw new ForbiddenException({
        statusCode: 403,
        message: messages.FORBIDDEN,
      });
    }

    return true;
  }
}
