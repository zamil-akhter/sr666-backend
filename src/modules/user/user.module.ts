import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthGuard } from 'src/common/guards/auth.guard';
import { RolesGuard } from 'src/common/guards/role.guard';
import { ResponseHandler } from 'src/common/helpers/response-handler';
import { SecuritySettings, SecuritySettingsSchema } from 'src/schemas/security-settings.schema';
import { User, UserSchema } from 'src/schemas/user.schema';
import { AuthModule } from '../auth/auth.module';
import { UserController } from './user.controller';
import { UserService } from './user.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: SecuritySettings.name, schema: SecuritySettingsSchema },
    ]),
    AuthModule,
  ],
  controllers: [UserController],
  providers: [UserService, ResponseHandler, AuthGuard, RolesGuard],
  exports: [UserService],
})
export class UserModule {}
