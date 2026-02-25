import { Injectable } from '@nestjs/common';
import { PrismaService } from '@cafecloud/shared-database';

@Injectable()
export class UserService {
  constructor(private readonly prisma: PrismaService) {}

  async findByEmailAndTenant(email: string, tenantId: string) {
    return this.prisma.user.findUnique({
      where: { email_tenantId: { email, tenantId } }, // uses @@unique([email, tenantId])
      include: { role: true, tenant: true },
    });
  }

  async create(data: any) {
    return this.prisma.user.create({
      data,
      include: { role: true, tenant: true },
    });
  }

  async findAll(tenantId: string) {
    return this.prisma.user.findMany({
      where: { tenantId },
      include: { role: true, branch: true },
    });
  }

  async findById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      include: { role: true, branch: true, tenant: true },
    });
  }

  async findOneByIdentifier(identifier: string) {
    return this.prisma.user.findFirst({
      where: { OR: [{ username: identifier }, { email: identifier }] },
      include: { role: true, branch: true, tenant: true },
    });
  }

  async update(id: string, data: any) {
    return this.prisma.user.update({ where: { id }, data });
  }

  async remove(id: string) {
    return this.prisma.user.delete({ where: { id } });
  }
}