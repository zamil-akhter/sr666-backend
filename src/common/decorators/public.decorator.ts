import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';

/**
 * Marks a route handler as public so AuthGuard treats the Bearer token as optional.
 */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
