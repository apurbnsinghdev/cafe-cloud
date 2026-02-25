import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '@cafecloud/shared-database';
import { JwtService } from '@nestjs/jwt';

describe('TenantController (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let jwtService: JwtService;
  let adminToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    
    await app.init();

    prisma = moduleFixture.get<PrismaService>(PrismaService);
    jwtService = moduleFixture.get<JwtService>(JwtService);

    // Create admin user and token
    const adminRole = await prisma.role.create({
      data: {
        name: 'super_admin',
        tenant: {
          create: {
            name: 'Admin Tenant',
            subdomain: 'admin',
            email: 'admin@test.com',
          },
        },
      },
    });

    const admin = await prisma.user.create({
      data: {
        username: 'tenant1',
        email: 'admin@test.com',
        password: 'hashed',
        firstName: 'Admin',
        lastName: 'User',
        roleId: adminRole.id,
        tenantId: adminRole.tenantId,
      },
    });

    adminToken = jwtService.sign({
      sub: admin.id,
      email: admin.email,
      role: 'super_admin',
      tenantId: admin.tenantId,
    });
  });

  afterAll(async () => {
    await prisma.$disconnect();
    await app.close();
  });

  describe('/tenants (POST)', () => {
    it('should create a new tenant', () => {
      return request(app.getHttpServer())
        .post('/tenants')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'E2E Test Cafe',
          subdomain: 'e2etest',
          email: 'e2e@test.com',
          phone: '+123456789',
        })
        .expect(201)
        .expect((res) => {
          expect(res.body.name).toBe('E2E Test Cafe');
          expect(res.body.subdomain).toBe('e2etest');
        });
    });

    it('should return 409 if subdomain exists', async () => {
      await request(app.getHttpServer())
        .post('/tenants')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Duplicate Cafe',
          subdomain: 'duplicate',
          email: 'dup@test.com',
        })
        .expect(201);

      return request(app.getHttpServer())
        .post('/tenants')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Duplicate Cafe 2',
          subdomain: 'duplicate',
          email: 'dup2@test.com',
        })
        .expect(409);
    });
  });

  describe('/tenants (GET)', () => {
    it('should return paginated tenants', async () => {
      // Create test tenants
      await Promise.all([
        prisma.tenant.create({ data: { name: 'Tenant 1', subdomain: 't1', email: 't1@test.com' } }),
        prisma.tenant.create({ data: { name: 'Tenant 2', subdomain: 't2', email: 't2@test.com' } }),
        prisma.tenant.create({ data: { name: 'Tenant 3', subdomain: 't3', email: 't3@test.com' } }),
      ]);

      return request(app.getHttpServer())
        .get('/tenants?page=1&limit=2')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.data).toHaveLength(2);
          expect(res.body.meta.total).toBeGreaterThanOrEqual(3);
        });
    });
  });
});