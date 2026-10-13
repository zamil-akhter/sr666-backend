import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

const ANSI_GREEN = '\x1b[32m';
const ANSI_RED = '\x1b[31m';
const ANSI_YELLOW = '\x1b[33m';
const ANSI_RESET = '\x1b[0m';

type RequestWithRoute = Omit<Request, 'route'> & {
  route?: {
    path?: string;
  };
};

/**
 * Logs HTTP method, route path, colored status code, and response duration for every request.
 */
@Injectable()
export class ExecutionTimeInterceptor implements NestInterceptor {
  private readonly logger = new Logger(ExecutionTimeInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const start = Date.now();
    const http = context.switchToHttp();
    const request = http.getRequest<RequestWithRoute>();
    const response = http.getResponse<Response>();

    return next.handle().pipe(
      tap(() => {
        const executionTime = Date.now() - start;
        const { method } = request;
        const url = request.route?.path ?? request.path;
        const isNotModified = response.statusMessage === 'Not Modified';
        const statusCode = isNotModified ? 200 : response.statusCode;

        const statusColor =
          statusCode >= 200 && statusCode < 300 ? ANSI_GREEN : ANSI_RED;
        const suffix = isNotModified ? ' (was 304)' : '';

        this.logger.debug(
          `${ANSI_YELLOW}[${method} API ${url}]${ANSI_RESET} responded with status ${statusColor}${statusCode}${ANSI_RESET}${suffix} in ${executionTime}ms`,
        );
      }),
    );
  }
}
