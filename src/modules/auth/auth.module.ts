import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthGuard } from 'src/common/guards/auth.guard';
import { ResponseHandler } from 'src/common/helpers/response-handler';
import { UserSession, UserSessionSchema } from 'src/schemas/user-session.schema';
import { User, UserSchema } from 'src/schemas/user.schema';
import { createJwtModuleOptions } from '../../config/jwt.config';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: UserSession.name, schema: UserSessionSchema },
    ]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: createJwtModuleOptions,
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, ResponseHandler, AuthGuard],
  exports: [AuthService, JwtModule, MongooseModule],
})
export class AuthModule {}
