import { Logger } from '@nestjs/common';
import { ConfigService, registerAs } from '@nestjs/config';
import type { JwtModuleOptions, JwtSignOptions } from '@nestjs/jwt';

export interface JwtConfig {
  secret: string;
  expiresIn: string;
  bcryptSaltRounds: number;
}

const DEV_FALLBACK_SECRET = 'sr666-dev-only-jwt-secret-change-in-production';

/**
 * Loads JWT and password hashing configuration from environment variables.
 */
export const jwtConfig = registerAs('jwt', (): JwtConfig => {
  const parsedSaltRounds = Number.parseInt(
    process.env.BCRYPT_SALT_ROUNDS ?? '10',
    10,
  );

  return {
    secret: process.env.JWT_SECRET ?? '',
    expiresIn: process.env.JWT_EXPIRES_IN ?? '365d',
    bcryptSaltRounds: Number.isFinite(parsedSaltRounds) ? parsedSaltRounds : 10,
  };
});

/**
 * Builds typed JwtModule options and guards against missing production secrets.
 */
export function createJwtModuleOptions(
  configService: ConfigService,
): JwtModuleOptions {
  const logger = new Logger('JWT');
  const configuredSecret = configService.get<string>('jwt.secret');
  const expiresIn = (configService.get<string>('jwt.expiresIn') ?? '365d') as JwtSignOptions['expiresIn'];

  let secret = configuredSecret?.trim() ?? '';

  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error(
        'Missing required environment variable: JWT_SECRET. Configure it before running in production.',
      );
    }

    logger.warn(
      'JWT_SECRET is not set. Using a development fallback secret; configure JWT_SECRET in .env.',
    );
    secret = DEV_FALLBACK_SECRET;
  }

  return {
    secret,
    signOptions: {
      expiresIn,
    },
  };
}
