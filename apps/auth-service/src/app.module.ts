import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';

import { SharedDatabaseModule } from '@cafecloud/shared-database';
import { SharedAuthModule, JwtAuthGuard, RolesGuard, TenantGuard } from '@cafecloud/shared-auth';

import { AppController } from './app.controller';
import { AppService } from './app.service';

import { AuthModule } from './modules/auth/auth.module';
import { TenantModule } from './modules/tenant/tenant.module';
import { UserModule } from './modules/user/user.module';
import { RoleModule } from './modules/role/role.module';
import { BranchModule } from './modules/branch/branch.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['apps/auth-service/.env', '.env'],
    }),

    SharedDatabaseModule,
    SharedAuthModule,
    AuthModule,
    UserModule,
    TenantModule,
    RoleModule,
    BranchModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,

    // Global guards (only if they skip @Public routes)
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    { provide: APP_GUARD, useClass: TenantGuard },
  ],
})
export class AppModule {}