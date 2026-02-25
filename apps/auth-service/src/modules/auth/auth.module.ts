import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService} from '@nestjs/config';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';

import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { UserModule } from '../user/user.module';

import { jwtConstants } from '@cafecloud/shared-auth/constants/auth.constants';
import { JwtStrategy } from '@cafecloud/shared-auth';
import { LocalStrategy } from '../../common/strategies/local.strategy';

@Module({
  imports: [
    ConfigModule,
    UserModule,
    PassportModule,
    JwtModule.registerAsync({
          imports: [ConfigModule],
          inject: [ConfigService],
          useFactory: (config: ConfigService) => ({
            global: true,
            secret: config.get<string>('JWT_SECRET') || jwtConstants.secret,
            signOptions: {
              expiresIn: config.get<string>('JWT_EXPIRES_IN') || '15m',
            } as any,
          }),
        }),
  ],
  controllers: [AuthController],
  providers: [AuthService, LocalStrategy, JwtStrategy],
  exports: [AuthService],
})
export class AuthModule {}