import { Module } from '@nestjs/common';
import type { MiddlewareConsumer, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ExecutionTimeInterceptor } from './common/interceptors/execution-time.interceptor';
import { RequestLoggerMiddleware } from './common/middleware/request-logger.middleware';
import { databaseConfig } from './config/database.config';
import { jwtConfig } from './config/jwt.config';
import { DatabaseModule } from './database/database.module';
import { AdminModule } from './modules/admin/admin.module';
import { AuthModule } from './modules/auth/auth.module';
import { FaqModule } from './modules/faq/faq.module';
import { FeedbackModule } from './modules/feedback/feedback.module';
import { FindUsModule } from './modules/find-us/find-us.module';
import { MessageCenterModule } from './modules/message-center/message-center.module';
import { SecurityQuestionModule } from './modules/security-question/security-question.module';
import { SupportChannelModule } from './modules/support-channel/support-channel.module';
import { UserModule } from './modules/user/user.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [databaseConfig, jwtConfig],
    }),
    DatabaseModule,
    AuthModule,
    UserModule,
    FaqModule,
    FeedbackModule,
    FindUsModule,
    MessageCenterModule,
    SecurityQuestionModule,
    SupportChannelModule,
    AdminModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_INTERCEPTOR,
      useClass: ExecutionTimeInterceptor,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(RequestLoggerMiddleware).forRoutes('{*path}');
  }
}
