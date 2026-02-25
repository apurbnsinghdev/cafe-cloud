import { Module, Global } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

// Guards
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { TenantGuard } from './guards/tenant.guard';

@Global()
@Module({
  imports: [
    ConfigModule,
  ],
  providers: [
    // Guards
    JwtAuthGuard,
    RolesGuard,
    TenantGuard,
  ],
  exports: [
    // Guards
    JwtAuthGuard,
    RolesGuard,
    TenantGuard
  ],
})
export class SharedAuthModule {}