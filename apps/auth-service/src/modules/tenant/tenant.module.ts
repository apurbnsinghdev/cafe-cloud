import { Module } from '@nestjs/common';
import { TenantController } from './tenant.controller';
import { TenantService } from './tenant.service';
import { SharedAuthModule } from '@cafecloud/shared-auth';
import { SharedDatabaseModule } from '@cafecloud/shared-database';

@Module({
  imports: [
    SharedAuthModule,  
    SharedDatabaseModule, 
  ],
  controllers: [TenantController],
  providers: [TenantService]
})
export class TenantModule {}
