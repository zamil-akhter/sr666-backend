import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { getConnectionToken } from '@nestjs/mongoose';
import { ConnectionStates } from 'mongoose';
import type { Connection } from 'mongoose';
import { AppModule } from './app.module';
import { setupSwagger, SWAGGER_PATH } from './config/swagger.config';

const logger = new Logger('Bootstrap');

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
  const app = await NestFactory.create(AppModule);
  const connection = app.get<Connection>(getConnectionToken());

  await assertDatabaseConnected(connection);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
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
