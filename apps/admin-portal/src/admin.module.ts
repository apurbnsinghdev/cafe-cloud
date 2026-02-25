import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HttpModule } from '@nestjs/axios';
import { AdminController } from './admin.controller';
//import { DashboardController } from './controllers/dashboard.controller';
//import { UsersController } from './controllers/users.controller';
//import { AdminService } from './admin.service';
import { AuthModule } from './modules/auth/auth.module';

//import { AdminAuthService } from './modules/auth/auth.service';
//import { AdminAuthController } from './modules/auth/auth.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    HttpModule,
    AuthModule,
  ],
  controllers: [AdminController],
})
export class AdminModule {}