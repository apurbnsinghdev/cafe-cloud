import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '@cafecloud/shared-database';
import { CreateTenantDto, UpdateTenantDto } from '@cafecloud/shared-dto/tenant.dto';

@Injectable()
export class TenantService {
  constructor(private prisma: PrismaService) {}

  async create(createTenantDto: CreateTenantDto, userId: string) {
    // Check if subdomain exists
    const existing = await this.prisma.tenant.findUnique({
      where: { subdomain: createTenantDto.subdomain },
    });

    if (existing) {
      throw new ConflictException('Subdomain already exists');
    }

    //Features as JSON
    const features = {
      enableMultiBranch: true,
      enableOnlineOrders: true,
      enableKitchenDisplay: true,
      enableLoyaltyProgram: false,
      enableDelivery: true,
      enableTakeaway: true,
      enableDineIn: true,
    };

    const tenant = await this.prisma.tenant.create({
      data: {
        name: createTenantDto.name,
        subdomain: createTenantDto.subdomain,
        logo: createTenantDto.logo,
        address: createTenantDto.address,
        phone: createTenantDto.phone,
        email: createTenantDto.email,
        //website: createTenantDto.website,
        //taxId: createTenantDto.taxId,
        //timezone: createTenantDto.timezone || 'Asia/Dhaka',
        //currency: createTenantDto.currency || 'BDT',
        //dateFormat: createTenantDto.dateFormat || 'DD/MM/YYYY',
        //createdBy: userId,
        settings: {
          create: {
            timezone: createTenantDto.timezone || 'Asia/Dhaka',
            currency: createTenantDto.currency || 'BDT',
            dateFormat: createTenantDto.dateFormat || 'DD/MM/YYYY',
            maxBranches: 10,
            maxUsersPerBranch: 50,
            features: features, // Store all features in JSON field
          },
        },
      },
      include: {
        settings: true,
        _count: {
          select: { branches: true, users: true },
        },
      },
    });

    return this.mapToResponse(tenant);
  }

  private mapToResponse(tenant: any) {
    return {
      id: tenant.id,
      name: tenant.name,
      subdomain: tenant.subdomain,
      logo: tenant.logo,
      email: tenant.email,
      phone: tenant.phone,
      address: tenant.address,
      timezone: tenant.timezone,
      currency: tenant.currency,
      dateFormat: tenant.dateFormat,
      isActive: tenant.isActive,
      features: tenant.settings?.features || {},
      settings: {
        maxBranches: tenant.settings?.maxBranches,
        maxUsersPerBranch: tenant.settings?.maxUsersPerBranch,
        ...tenant.settings?.features,
      },
      stats: {
        branches: tenant._count?.branches || 0,
        users: tenant._count?.users || 0,
      },
      createdAt: tenant.createdAt,
      updatedAt: tenant.updatedAt,
    };
  }
}