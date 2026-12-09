import { BadRequestException, Logger, ValidationPipe } from '@nestjs/common';
import type { ValidationError } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { getConnectionToken } from '@nestjs/mongoose';
import { join } from 'node:path';
import { ConnectionStates } from 'mongoose';
import type { Connection } from 'mongoose';
import { AppModule } from './app.module';
import { setupSwagger, SWAGGER_PATH } from './config/swagger.config';

const logger = new Logger('Bootstrap');

/**
 * Extracts the first human-readable message from nested class-validator errors.
 */
function extractFirstValidationMessage(errors: ValidationError[]): string {
  for (const error of errors) {
    if (error.constraints) {
      const firstMessage = Object.values(error.constraints)[0];
      if (firstMessage) {
        return firstMessage;
      }
    }

    if (error.children && error.children.length > 0) {
      const childMessage = extractFirstValidationMessage(error.children);
      if (childMessage) {
        return childMessage;
      }
    }
  }

  return 'Validation failed.';
}

/**
 * Ensures the MongoDB connection is active before the HTTP server starts accepting traffic.
 */
async function assertDatabaseConnected(connection: Connection): Promise<void> {
  if (connection.readyState === ConnectionStates.connected) {
    return;
  }

  await connection.asPromise();

  if (
    (connection.readyState as ConnectionStates) !== ConnectionStates.connected
  ) {
    throw new Error(
      `Database is not connected (readyState=${connection.readyState}). Aborting server startup.`,
    );
  }
}

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const connection = app.get<Connection>(getConnectionToken());

  await assertDatabaseConnected(connection);
  app.useStaticAssets(join(process.cwd(), 'uploads'), { prefix: '/uploads/' });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      stopAtFirstError: true,
      exceptionFactory: (errors: ValidationError[]) =>
        new BadRequestException({
          statusCode: 400,
          message: extractFirstValidationMessage(errors),
        }),
    }),
  );
  app.enableCors({
    origin: process.env.CORS_ORIGIN
      ? process.env.CORS_ORIGIN.split(',').map((origin) => origin.trim())
      : true,
    credentials: true,
  });
  app.enableShutdownHooks();
  setupSwagger(app);

  const port = process.env.PORT ?? 3000;
  await app.listen(port);

  logger.log(`Server is running on http://localhost:${port}`);
  logger.log(
    `Swagger documentation available at http://localhost:${port}/${SWAGGER_PATH}`,
  );
}

bootstrap().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  logger.error(`Server startup aborted: ${message}`);
  process.exit(1);
});
