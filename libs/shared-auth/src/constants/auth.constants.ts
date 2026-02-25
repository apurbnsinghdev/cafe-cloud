export const IS_PUBLIC_KEY = 'isPublic';
export const ROLES_KEY = 'roles';
export const TENANT_HEADER = 'x-tenant-id'; // or x-tenant-subdomain

export const jwtConstants = {
  secret: process.env.JWT_SECRET || '',
};