import { Logger } from '@nestjs/common';
import { ConfigService, registerAs } from '@nestjs/config';
import type { MongooseModuleOptions } from '@nestjs/mongoose';
import type { Connection } from 'mongoose';

export interface DatabaseConfig {
  uri: string;
  dbName: string;
}

/**
 * Loads MongoDB configuration values from environment variables.
 */
export const databaseConfig = registerAs('database', (): DatabaseConfig => ({
  uri: process.env.MONGODB_URI ?? '',
  dbName: process.env.MONGODB_DB_NAME ?? 'sr666',
}));

/**
 * Builds typed Mongoose connection options and attaches lifecycle loggers.
 */
export function createMongooseOptions(
  configService: ConfigService,
): MongooseModuleOptions {
  const logger = new Logger('MongoDB');
  const uri = configService.get<string>('database.uri');
  const dbName = configService.get<string>('database.dbName') ?? 'sr666';

  if (!uri) {
    throw new Error(
      'Missing required environment variable: MONGODB_URI. Copy .env.example to .env and configure it.',
    );
  }

  return {
    uri,
    dbName,
    lazyConnection: false,
    retryAttempts: 0,
    serverSelectionTimeoutMS: 5000,
    autoIndex: process.env.NODE_ENV !== 'production',
    onConnectionCreate(connection: Connection) {
      connection.on('connected', () => {
        logger.log(`Connected to MongoDB database "${dbName}"`);
      });
      connection.on('reconnected', () => {
        logger.log(`Reconnected to MongoDB database "${dbName}"`);
      });
      connection.on('disconnected', () => {
        logger.warn(`Disconnected from MongoDB database "${dbName}"`);
      });
      connection.on('error', (error: Error) => {
        logger.error(`MongoDB connection error: ${error.message}`);
      });

      return connection;
    },
  };
}
