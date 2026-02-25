import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { TenantService } from './tenant.service';
import { CreateTenantDto, UpdateTenantDto } from '@cafecloud/shared-dto/tenant.dto';
import {
  JwtAuthGuard,
  RolesGuard,
  Roles,
  CurrentUser,
  Public,
} from '@cafecloud/shared-auth';

@ApiTags('tenants')
@ApiBearerAuth()
@Controller('tenants')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TenantController {
  constructor(private readonly tenantService: TenantService) {}

  @Post()
  @Roles('super_admin')
  @ApiOperation({ summary: 'Create a new tenant' })
  @ApiResponse({ status: 201, description: 'Tenant created' })
  async create(@Body() createTenantDto: CreateTenantDto, @CurrentUser() user: any) {
    return this.tenantService.create(createTenantDto, user.id);
  }

  @Get()
  @Roles('super_admin')
  @ApiOperation({ summary: 'Get all tenants' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  async findAll(@Query('page') page = 1, @Query('limit') limit = 10) {
    return 'all tenants with pagination (not implemented)';
  }

  @Get('profile')
  @ApiOperation({ summary: 'Get current user tenant' })
  async getMyTenant(@CurrentUser() user: any) {
    return 'tenant of current user (not implemented)';
  }

  @Get(':id')
  @Roles('super_admin', 'tenant_admin')
  @ApiOperation({ summary: 'Get tenant by ID' })
  async findOne(@Param('id') id: string) {
    return "tenant by id (not implemented)";
  }

  @Patch(':id')
  @Roles('super_admin', 'tenant_admin')
  @ApiOperation({ summary: 'Update tenant' })
  async update(@Param('id') id: string, @Body() updateTenantDto: UpdateTenantDto) {
    return 'update tenant (not implemented)';
  }

  @Delete(':id')
  @Roles('super_admin')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete tenant' })
  async remove(@Param('id') id: string) {
    await "delete tenant (not implemented)";
  }

  @Public()
  @Get('subdomain/:subdomain')
  @ApiOperation({ summary: 'Get tenant by subdomain (public)' })
  async findBySubdomain(@Param('subdomain') subdomain: string) {
    return "tenant by subdomain (not implemented)";
  }
}