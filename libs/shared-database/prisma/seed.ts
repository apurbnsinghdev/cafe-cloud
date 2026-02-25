import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import * as bcrypt from "bcrypt";

const connectionString = `${process.env.DATABASE_URL}`;
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Seeding database...');

  // Create default permissions
  const permissions = [
    // User Management
    { name: 'users:create', resource: 'users', action: 'create', description: 'Create new users' },
    { name: 'users:read', resource: 'users', action: 'read', description: 'View users' },
    { name: 'users:update', resource: 'users', action: 'update', description: 'Update users' },
    { name: 'users:delete', resource: 'users', action: 'delete', description: 'Delete users' },
    
    // Role Management
    { name: 'roles:create', resource: 'roles', action: 'create', description: 'Create roles' },
    { name: 'roles:read', resource: 'roles', action: 'read', description: 'View roles' },
    { name: 'roles:update', resource: 'roles', action: 'update', description: 'Update roles' },
    { name: 'roles:delete', resource: 'roles', action: 'delete', description: 'Delete roles' },
    
    // Order Management
    { name: 'orders:create', resource: 'orders', action: 'create', description: 'Create orders' },
    { name: 'orders:read', resource: 'orders', action: 'read', description: 'View orders' },
    { name: 'orders:update', resource: 'orders', action: 'update', description: 'Update orders' },
    { name: 'orders:delete', resource: 'orders', action: 'delete', description: 'Delete orders' },
    { name: 'orders:manage', resource: 'orders', action: 'manage', description: 'Manage all orders' },
    
    // Catalog Management
    { name: 'catalog:create', resource: 'catalog', action: 'create', description: 'Create menu items' },
    { name: 'catalog:read', resource: 'catalog', action: 'read', description: 'View menu' },
    { name: 'catalog:update', resource: 'catalog', action: 'update', description: 'Update menu' },
    { name: 'catalog:delete', resource: 'catalog', action: 'delete', description: 'Delete menu' },
    
    // Reports
    { name: 'reports:read', resource: 'reports', action: 'read', description: 'View reports' },
    { name: 'reports:export', resource: 'reports', action: 'export', description: 'Export reports' },
    
    // Tenant Management
    { name: 'tenant:manage', resource: 'tenant', action: 'manage', description: 'Manage tenant settings' },
    { name: 'branch:manage', resource: 'branch', action: 'manage', description: 'Manage branches' },
    
    // Payment
    { name: 'payment:process', resource: 'payment', action: 'process', description: 'Process payments' },
    { name: 'payment:refund', resource: 'payment', action: 'refund', description: 'Refund payments' },
  ];

  for (const perm of permissions) {
    await prisma.permission.upsert({
      where: { name: perm.name },
      update: {},
      create: perm,
    });
  }
  console.log('Permissions created');

  // Create default admin tenant
  const adminTenant = await prisma.tenant.upsert({
    where: { subdomain: 'admin' },
    update: {},
    create: {
      name: 'System Admin',
      subdomain: 'admin',
      email: 'admin@cafecloud.com',
      phone: '+880123456789',
      address: 'Dhaka, Bangladesh',
      settings: {
        create: {
          timezone: 'Asia/Dhaka',
          currency: 'BDT',
          features: {},
        },
      },
    },
  });
  console.log('Admin tenant created');

  // Create default branches for admin tenant
  const branches = [
    { name: 'Main Branch', code: 'MAIN', address: 'Dhaka Main' },
    { name: 'Uttara Branch', code: 'UTT', address: 'Uttara, Dhaka' },
    { name: 'Gulshan Branch', code: 'GUL', address: 'Gulshan, Dhaka' },
  ];

  for (const branch of branches) {
    await prisma.branch.upsert({
      where: { 
        code_tenantId: { 
          code: branch.code, 
          tenantId: adminTenant.id 
        } 
      },
      update: {},
      create: {
        ...branch,
        tenantId: adminTenant.id,
      },
    });
  }
  console.log('Branches created');

  // Create system roles
  const systemRoles = [
    { name: 'super_admin', description: 'Full system access across all tenants' },
    { name: 'tenant_admin', description: 'Full access within a tenant' },
    { name: 'branch_manager', description: 'Manage a specific branch' },
    { name: 'cashier', description: 'Process orders and payments' },
    { name: 'kitchen_staff', description: 'View and update kitchen orders' },
    { name: 'customer', description: 'Regular customer with basic permissions' },
  ];

  for (const role of systemRoles) {
    await prisma.role.upsert({
      where: { 
        name_tenantId: { 
          name: role.name, 
          tenantId: adminTenant.id 
        } 
      },
      update: {},
      create: {
        ...role,
        isSystem: true,
        tenantId: adminTenant.id,
      },
    });
  }
  console.log('System roles created');

  // Assign permissions to roles
  const superAdminRole = await prisma.role.findFirst({
    where: { name: 'super_admin', tenantId: adminTenant.id },
  });

  const allPermissions = await prisma.permission.findMany();
  
  if (superAdminRole) {
    for (const perm of allPermissions) {
      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: superAdminRole.id,
            permissionId: perm.id,
          },
        },
        update: {},
        create: {
          roleId: superAdminRole.id,
          permissionId: perm.id,
        },
      });
    }
  }
  console.log('Permissions assigned to super_admin');

  // Create admin user
  const hashedPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'Admin@123', 10);
  
  const adminRole = await prisma.role.findFirst({
    where: { name: 'super_admin', tenantId: adminTenant.id },
  });

  const mainBranch = await prisma.branch.findFirst({
    where: { code: 'MAIN', tenantId: adminTenant.id },
  });

  if (adminRole && mainBranch) {
    await prisma.user.upsert({
      where: { email: process.env.ADMIN_EMAIL || 'admin@cafecloud.com' },
      update: {},
      create: {
        email: process.env.ADMIN_EMAIL || 'admin@cafecloud.com',
        password: hashedPassword,
        firstName: process.env.ADMIN_FIRST_NAME || 'Super',
        lastName: process.env.ADMIN_LAST_NAME || 'Admin',
        isEmailVerified: true,
        tenantId: adminTenant.id,
        branchId: mainBranch.id,
        roleId: adminRole.id,
      },
    });
  }
  console.log('Admin user created');

  console.log('Seeding completed!');
}

main()
  .catch((e) => {
    console.error('Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });