import { SetMetadata } from '@nestjs/common';
import type { RoleEnum } from 'src/common/helpers/enum';

export const ROLES_KEY = 'roles';

/**
 * Attaches required role metadata to a route handler or controller.
 */
export const Roles = (...roles: RoleEnum[]) => SetMetadata(ROLES_KEY, roles);
