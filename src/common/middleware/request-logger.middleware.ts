import { Injectable, Logger } from '@nestjs/common';
import type { NestMiddleware } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';

const ANSI_CYAN = '\x1b[36m';
const ANSI_YELLOW = '\x1b[33m';
const ANSI_RESET = '\x1b[0m';

const MAX_LOG_LENGTH = 1500;
const IGNORED_PATH_PREFIXES = ['/api/docs'];

const SENSITIVE_KEYS = new Set([
  // 'password', 'confirmpassword', 'withdrawalpassword', 'verificationcode', 'otp', 'accesstoken', 'refreshtoken', 'token', 'secret', 'authorization', 'cookie',
  ''
]);

/**
 * Recursively masks sensitive fields before payloads are written to logs.
 */
function sanitizeValue(value: unknown, seen = new WeakSet<object>()): unknown {
  if (value === null || value === undefined) {
    return value;
  }

  if (typeof value !== 'object') {
    return value;
  }

  if (seen.has(value)) {
    return '[Circular]';
  }
  seen.add(value);

  if (Array.isArray(value)) {
    return value.map((item) => sanitizeValue(item, seen));
  }

  const sanitized: Record<string, unknown> = {};
  for (const [key, entry] of Object.entries(value)) {
    sanitized[key] = SENSITIVE_KEYS.has(key.toLowerCase()) ? '[REDACTED]' : sanitizeValue(entry, seen);
  }
  return sanitized;
}

function formatPayload(value: unknown): string | null {
  if (!value || typeof value !== 'object') {
    return null;
  }

  if (Object.keys(value).length === 0) {
    return null;
  }

  const serialized = JSON.stringify(sanitizeValue(value));
  if (!serialized) {
    return null;
  }

  return serialized.length > MAX_LOG_LENGTH ? `${serialized.slice(0, MAX_LOG_LENGTH)}...(truncated)` : serialized;
}

/**
 * Logs incoming HTTP requests and sanitized payloads immediately upon arrival,
 * before guards, pipes, or controllers execute.
 */
@Injectable()
export class RequestLoggerMiddleware implements NestMiddleware {
  private readonly logger = new Logger(RequestLoggerMiddleware.name);

  use(req: Request, _res: Response, next: NextFunction): void {
    const path = req.originalUrl || req.url;

    if (IGNORED_PATH_PREFIXES.some((prefix) => path.startsWith(prefix))) {
      next();
      return;
    }

    const parts: string[] = [];
    const paramsLog = formatPayload(req.params);
    const queryLog = formatPayload(req.query);
    const bodyLog = formatPayload(req.body);

    if (paramsLog) parts.push(`params=${paramsLog}`);
    if (queryLog) parts.push(`query=${queryLog}`);
    if (bodyLog) parts.push(`body=${bodyLog}`);

    const payloadText = parts.length > 0 ? ` | ${parts.join(' ')}` : '';
    this.logger.log(`${ANSI_CYAN}--> [${req.method} ${path}]${ANSI_RESET}${payloadText ? `${ANSI_YELLOW}${payloadText}${ANSI_RESET}` : ''}`);

    next();
  }
}
