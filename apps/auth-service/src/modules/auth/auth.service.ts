import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

import { PrismaService } from '@cafecloud/shared-database';
import { RegisterDto } from '@cafecloud/shared-dto';
import { UserService } from '../user/user.service';
import type { SignOptions } from 'jsonwebtoken';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly usersService: UserService,
    private readonly jwtService: JwtService,
  ) {}

  //API Token Response
  private async generateTokenResponse(user: any, type: string) {

    const expiresIn = this.getExpiryTime(type);
    const refreshExpiresIn = (process.env.REFRESH_EXPIRES_IN || '7d') as SignOptions['expiresIn'];

    const payload = {
      sub: user.id,
      username: user.username,
      email: user.email,
      role: user.role.name,
      tenantId: user.tenantId,
      tenantSubdomain: user.tenant?.subdomain,
      tenantName: user.tenant?.name,
      branchId: user.branchId,
      branchName: user.branch?.name,
      type,
    };

    const accessToken = await this.jwtService.signAsync(payload, {expiresIn});

    const refreshToken = await this.jwtService.signAsync(
      { sub: user.id, tenantId: user.tenantId, type: 'refresh' },
      {
        secret: process.env.REFRESH_SECRET,
        expiresIn: refreshExpiresIn,
      },
    );

    return {
      accessToken,
      refreshToken,
      tokenType: 'Bearer',
      expiresIn,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        name: `${user.firstName} ${user.lastName}`,
        role: user.role.name,
        permissions: user.role.permissions || [],
      },
    };
  }
  private getExpiryTime(type: string): number {
    const expiryMap = {
      admin: 3600,      // 1 hour
      staff: 28800,     // 8 hours
      customer: 86400,  // 24 hours
      api: 31536000,    // 1 year
    };
    return expiryMap[type] || 3600;
  }

  async validateUser(dto: { identifier: string; password: string }): Promise<any> {
    const user = await this.usersService.findOneByIdentifier(dto.identifier);
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const ok = await bcrypt.compare(dto.password, user.password);
    if (!ok) throw new UnauthorizedException('Invalid credentials');

    const roleName = typeof user.role === 'string' ? user.role : user.role?.name;

    return this.generateTokenResponse(user, roleName);
  }

  async login(user: any) {
    const roleName = typeof user.role === 'string' ? user.role : user.role?.name;
    return this.generateTokenResponse(user, roleName);
  }

  async register(dto: RegisterDto) {
    const tenant = await this.getTenantBySubdomain(dto.subdomain);

    const existing = await this.usersService.findByEmailAndTenant(dto.email, tenant.id);
    if (existing) throw new BadRequestException('Email already exists in this tenant');

    const hashed = await bcrypt.hash(dto.password, 10);

    const defaultRole = await this.prisma.role.findFirst({
      where: { tenantId: tenant.id, name: 'customer' },
    });
    if (!defaultRole) throw new BadRequestException('Default role not configured for tenant');

    const user = await this.usersService.create({
      firstName: dto.firstName,
      lastName: dto.lastName,
      email: dto.email,
      phone: dto.phone,
      password: hashed,
      tenantId: tenant.id,
      roleId: defaultRole.id,
    });

    const roleName = user.role?.name || 'customer';

    return this.generateTokenResponse(user, roleName);
  }

  async refresh(refreshToken: string) {
    if (!refreshToken) throw new UnauthorizedException('Refresh token required');

    let decoded: any;
    try {
      decoded = await this.jwtService.verifyAsync(refreshToken, {
        secret: process.env.REFRESH_SECRET,
      });
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: decoded.sub },
      include: { role: true, tenant: true },
    });
    if (!user || !user.isActive) throw new UnauthorizedException('User inactive');

    const roleName = user.role?.name;

    return this.generateTokenResponse(user, roleName);
  }

  private async getTenantBySubdomain(subdomain?: string) {
    if (!subdomain) throw new BadRequestException('Tenant subdomain is required');

    const tenant = await this.prisma.tenant.findUnique({ where: { subdomain } });
    if (!tenant || !tenant.isActive) throw new UnauthorizedException('Invalid or inactive tenant');

    return tenant;
  }
}